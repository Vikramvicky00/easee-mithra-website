import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import fastifyStatic from '@fastify/static';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';
import { EaseeNeuralEngine } from './neuralBridge.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const fastify = Fastify({
  // Log the path only: query strings can carry tokens (e.g. Meta's webhook verify token).
  logger: {
    serializers: {
      req(req) {
        return { method: req.method, url: String(req.url || '').split('?')[0], remoteAddress: req.ip };
      }
    }
  },
  // Hostinger (and most hosts) put a proxy in front: take the visitor's IP from it, for the rate limits below.
  trustProxy: true
});

// Register Plugins
// The website and its API share one address, so browsers need no CORS. Other sites may call the API only
// if listed in ALLOWED_ORIGINS (comma separated). Server-to-server calls (/v1/leads) are not affected.
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
await fastify.register(cors, {
  origin: allowedOrigins.length ? allowedOrigins : false,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
});

await fastify.register(websocket);

// ================= AUTH & KEY HELPERS =================

// The leads master key comes only from the environment (LEADS_ACCESS_KEY, at least 10 characters; wrong tries are rate limited).
// Without it the master login is switched off; client keys still work.
const LEADS_MASTER_ACCESS_KEY = (process.env.LEADS_ACCESS_KEY || '').trim();
const MASTER_ENABLED = LEADS_MASTER_ACCESS_KEY.length >= 10;
if (!MASTER_ENABLED) {
  console.warn('LEADS_ACCESS_KEY is not set (or shorter than 10 characters): the master leads login is switched off.');
}

function sameSecret(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Keys are accepted only in headers, never in the URL (URLs end up in logs and browser history).
function extractApiKey(request) {
  const xApiKey = request.headers['x-api-key'];
  if (typeof xApiKey === 'string' && xApiKey.trim()) return xApiKey.trim();

  const authHeader = request.headers['authorization'];
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

function authenticateKey(key) {
  if (!key || key.length > 200) return null;
  if (MASTER_ENABLED && sameSecret(key, LEADS_MASTER_ACCESS_KEY)) {
    return {
      id: '__all__',
      name: 'EaSee Mitra — Demo Leads Portal',
      industry: 'platform',
      wallet_balance: 10000,
      isMaster: true
    };
  }
  const tenant = db.prepare('SELECT * FROM tenants WHERE api_key = ?').get(key);
  return tenant || null;
}

function authenticateTenantByKey(request) {
  return authenticateKey(extractApiKey(request));
}

// A tenant as it may be shown to the browser: never its key.
function publicTenant(t) {
  if (!t) return null;
  return { id: t.id, name: t.name, industry: t.industry, wallet_balance: t.wallet_balance, isMaster: Boolean(t.isMaster) };
}

// ---- simple in-memory rate limits (per visitor IP) ----
const hits = new Map();
function overLimit(bucket, request, max, windowMs) {
  const k = bucket + '|' + request.ip;
  const now = Date.now();
  let h = hits.get(k);
  if (!h || now - h.start > windowMs) { h = { start: now, n: 0 }; hits.set(k, h); }
  h.n += 1;
  return h.n > max;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, h] of hits) if (now - h.start > 60 * 60 * 1000) hits.delete(k);
}, 10 * 60 * 1000).unref();

function tooMany(reply) {
  return reply.status(429).send({ success: false, error: 'Too many requests. Please wait a few minutes and try again.' });
}

// Routes behind a key: master sees every tenant's rows, a tenant only its own.
function requireTenant(request, reply) {
  const tenant = authenticateTenantByKey(request);
  if (!tenant) {
    if (overLimit('badkey', request, 30, 15 * 60 * 1000)) { tooMany(reply); return null; }
    reply.status(401).send({ success: false, error: 'Unauthorized: valid X-API-Key or Authorization Bearer key required.' });
    return null;
  }
  return tenant;
}

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

function formatLead(row) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || '',
    businessName: row.business_name || '',
    businessType: row.business_type || 'healthcare',
    requirement: row.requirement || row.notes || row.business_type || '',
    demoDate: row.demo_date || '',
    demoTimeSlot: row.demo_time_slot || row.preferred_time || '',
    preferredLanguage: row.preferred_language || 'Hinglish',
    preferredTime: row.preferred_time || [row.demo_date, row.demo_time_slot].filter(Boolean).join(' • '),
    source: row.source || 'website_demo',
    status: row.status || 'new',
    notes: row.notes || '',
    metadata: row.metadata_json ? JSON.parse(row.metadata_json) : {},
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// ================= API ROUTES =================

// 1. Health & Engine Status
fastify.get('/api/health', async () => {
  return {
    status: 'healthy',
    platform: 'EaSee Mitra Voice Engine',
    version: '2.0.0',
    database: 'SQLite (WAL Mode)',
    neuralEngineStatus: 'online',
    timestamp: new Date().toISOString()
  };
});

// 1b. Client Portal Authentication (Key Login + Demo/Email Login)
fastify.post('/api/auth/login', async (request, reply) => {
  const body = request.body || {};
  const suppliedKey = String(body.apiKey || body.accessKey || extractApiKey(request) || '').trim();

  if (suppliedKey) {
    // At most 10 tries per 15 minutes per visitor, so keys can't be guessed.
    if (overLimit('login', request, 10, 15 * 60 * 1000)) return tooMany(reply);
    const tenant = authenticateKey(suppliedKey);
    if (!tenant) {
      return reply.status(401).send({
        success: false,
        error: 'Invalid Access Key. Please verify your key and try again.'
      });
    }
    // The key handed back is the one the visitor just typed (the portal keeps it for this browser tab).
    return {
      success: true,
      authMode: tenant.isMaster ? 'master_access_key' : 'api_key',
      tenant: { ...publicTenant(tenant), api_key: suppliedKey }
    };
  }

  // Email / demo sign-in has no real check behind it: it opens the demo workspace only, with no key.
  if (body.demo || (body.email && String(body.email).trim())) {
    const tenant = db.prepare('SELECT * FROM tenants WHERE id = ?').get('tenant_fortis_01')
      || db.prepare('SELECT * FROM tenants LIMIT 1').get();
    if (!tenant) {
      return reply.status(404).send({ success: false, error: 'No tenant workspace configured' });
    }
    return {
      success: true,
      authMode: 'demo',
      tenant: publicTenant(tenant)
    };
  }

  return reply.status(400).send({
    success: false,
    error: 'Provide an API Access Key or valid work email to sign in.'
  });
});

// 2. Tenant Info & Wallet (never includes the key)
fastify.get('/api/tenant', async (request, reply) => {
  const keyTenant = authenticateTenantByKey(request);
  const tenant = keyTenant || db.prepare('SELECT * FROM tenants LIMIT 1').get();
  if (!tenant) return reply.status(404).send({ error: 'Tenant not found' });
  return publicTenant(tenant);
});

// 3. Voice Agents CRUD (Persistent) — key required; the public console falls back to its sample agents.
fastify.get('/api/agents', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  const rows = tenant.isMaster
    ? db.prepare('SELECT * FROM voice_agents ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM voice_agents WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    role: r.role,
    description: r.description,
    language: r.language,
    languageCode: r.language_code,
    voiceName: r.voice_name,
    voiceGender: r.voice_gender,
    voiceTone: r.voice_tone,
    systemPrompt: r.system_prompt,
    temperature: r.temperature,
    interruptionSensitivity: r.interruption_sensitivity,
    silenceThresholdMs: r.silence_threshold_ms,
    latencyMode: r.latency_mode,
    neuralDeploymentId: r.neural_deployment_id,
    status: r.status,
    assignedNumber: r.assigned_number,
    autoWhatsAppFollowup: Boolean(r.auto_whatsapp_followup),
    tools: r.tools_json ? JSON.parse(r.tools_json) : [],
    knowledgeBases: []
  }));
});

fastify.post('/api/agents', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  const a = request.body || {};
  const now = new Date().toISOString();
  const id = a.id || `agent-${Date.now()}`;

  const stmt = db.prepare(`
    INSERT INTO voice_agents (
      id, tenant_id, name, role, description, language, language_code,
      voice_name, voice_gender, voice_tone, system_prompt, temperature,
      interruption_sensitivity, silence_threshold_ms, latency_mode,
      neural_deployment_id, status, assigned_number, auto_whatsapp_followup,
      tools_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    tenant.isMaster ? 'tenant_fortis_01' : tenant.id,
    a.name,
    a.role,
    a.description || '',
    a.language,
    a.languageCode,
    a.voiceName,
    a.voiceGender,
    a.voiceTone || '',
    a.systemPrompt,
    a.temperature ?? 0.3,
    a.interruptionSensitivity ?? 0.75,
    a.silenceThresholdMs ?? 400,
    a.latencyMode || 'ultra_fast',
    a.neuralDeploymentId || `el_dep_${Date.now()}`,
    a.status || 'deployed',
    a.assignedNumber || '',
    a.autoWhatsAppFollowup ? 1 : 0,
    JSON.stringify(a.tools || []),
    now,
    now
  );

  return { success: true, id, message: 'Voice agent created and persisted' };
});

fastify.put('/api/agents/:id', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  const { id } = request.params;
  const a = request.body || {};
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    UPDATE voice_agents SET
      name = ?, role = ?, description = ?, language = ?, language_code = ?,
      voice_name = ?, voice_gender = ?, voice_tone = ?, system_prompt = ?,
      temperature = ?, interruption_sensitivity = ?, silence_threshold_ms = ?,
      latency_mode = ?, status = ?, assigned_number = ?, auto_whatsapp_followup = ?,
      tools_json = ?, updated_at = ?
    WHERE id = ? AND (? = 1 OR tenant_id = ?)
  `);

  const result = stmt.run(
    a.name,
    a.role,
    a.description || '',
    a.language,
    a.languageCode,
    a.voiceName,
    a.voiceGender,
    a.voiceTone || '',
    a.systemPrompt,
    a.temperature ?? 0.3,
    a.interruptionSensitivity ?? 0.75,
    a.silenceThresholdMs ?? 400,
    a.latencyMode || 'ultra_fast',
    a.status || 'deployed',
    a.assignedNumber || '',
    a.autoWhatsAppFollowup ? 1 : 0,
    JSON.stringify(a.tools || []),
    now,
    id,
    tenant.isMaster ? 1 : 0,
    tenant.id
  );

  return { success: true, changes: result.changes, message: 'Voice agent updated' };
});

fastify.delete('/api/agents/:id', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  const { id } = request.params;
  const stmt = db.prepare('DELETE FROM voice_agents WHERE id = ? AND (? = 1 OR tenant_id = ?)');
  const result = stmt.run(id, tenant.isMaster ? 1 : 0, tenant.id);
  return { success: true, deleted: result.changes > 0 };
});

// 4. Call Logs (Persistent)
fastify.get('/api/calls', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  const rows = tenant.isMaster
    ? db.prepare('SELECT * FROM call_logs ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM call_logs WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
  return rows.map(r => ({
    id: r.id,
    timestamp: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    callerNumber: r.caller_number,
    agentId: r.agent_id,
    agentName: 'Priya — Clinical Receptionist',
    durationSeconds: r.duration_seconds,
    language: r.language,
    sentiment: r.sentiment,
    sentimentScore: r.sentiment_score,
    extractedData: r.extracted_data_json ? JSON.parse(r.extracted_data_json) : {},
    transcript: r.transcript_json ? JSON.parse(r.transcript_json) : [],
    audioUrl: r.audio_url,
    status: r.status
  }));
});

// 5. Telephony Numbers (Persistent)
fastify.get('/api/telephony', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  return tenant.isMaster
    ? db.prepare('SELECT * FROM telephony_numbers ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM telephony_numbers WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
});

fastify.post('/api/telephony/assign', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  const { numberId, agentId } = request.body || {};
  const stmt = db.prepare('UPDATE telephony_numbers SET assigned_agent_id = ? WHERE id = ? AND (? = 1 OR tenant_id = ?)');
  stmt.run(agentId, numberId, tenant.isMaster ? 1 : 0, tenant.id);
  return { success: true, message: 'Number bound to voice agent' };
});

// 6. Universal Software Integration Hook (REST Booking API)
fastify.post('/api/integrations/booking', async (request, reply) => {
  // Public (the website's demo call posts here): limit how often one visitor can write.
  if (overLimit('booking', request, 20, 60 * 60 * 1000)) return tooMany(reply);
  const raw = request.body || {};
  const b = {};
  for (const k of ['customer_name', 'caller_phone', 'business_type', 'action', 'booking_date', 'slot_time', 'language']) {
    if (raw[k] !== undefined && raw[k] !== null) b[k] = clip(raw[k], 120);
  }
  b.auto_whatsapp_dispatch = Boolean(raw.auto_whatsapp_dispatch);
  const id = `bk-${Date.now()}`;
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO bookings (
      id, tenant_id, customer_name, caller_phone, business_type, action,
      booking_date, slot_time, language, status, whatsapp_status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    'tenant_fortis_01',
    b.customer_name || 'Walk-in Patient',
    b.caller_phone || '+91 98402 11982',
    b.business_type || 'healthcare',
    b.action || 'book_appointment',
    b.booking_date || new Date().toISOString().split('T')[0],
    b.slot_time || '11:30 AM',
    b.language || 'Hinglish',
    'confirmed',
    b.auto_whatsapp_dispatch ? 'dispatched' : 'skipped',
    now
  );

  return {
    success: true,
    booking_id: id,
    status: 'confirmed',
    whatsapp_dispatch: b.auto_whatsapp_dispatch ? 'SENT (Easee Connects WhatsApp API 200 OK)' : 'SKIPPED',
    synced_to_emr: true
  };
});

// 6b. Leads Capture & Dental EMR / CRM Leads Endpoints (API Key Authenticated)
async function handleListLeads(request, reply) {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;

  const { status, search } = request.query || {};
  let query = tenant.isMaster ? 'SELECT * FROM leads WHERE 1=1' : 'SELECT * FROM leads WHERE tenant_id = ?';
  const params = tenant.isMaster ? [] : [tenant.id];

  if (status && status !== 'all') {
    query += ' AND status = ?';
    params.push(status);
  }
  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    query += ' AND (full_name LIKE ? OR phone LIKE ? OR requirement LIKE ? OR business_name LIKE ?)';
    params.push(term, term, term, term);
  }
  query += ' ORDER BY created_at DESC';

  const rows = db.prepare(query).all(...params);
  return {
    success: true,
    tenantId: tenant.id,
    tenantName: tenant.name,
    count: rows.length,
    leads: rows.map(formatLead)
  };
}

async function handleCreateLead(request, reply, requireKey) {
  const suppliedKey = extractApiKey(request);
  let tenant = null;

  if (suppliedKey) {
    tenant = authenticateTenantByKey(request);
    if (!tenant) {
      if (overLimit('badkey', request, 30, 15 * 60 * 1000)) return tooMany(reply);
      return reply.status(401).send({
        success: false,
        error: 'Unauthorized: Invalid API key.'
      });
    }
  } else if (requireKey) {
    return reply.status(401).send({
      success: false,
      error: 'Unauthorized: X-API-Key or Authorization Bearer key is required for /v1/leads.'
    });
  } else {
    // Public "Book a demo" form: at most 10 bookings per hour per visitor.
    if (overLimit('lead', request, 10, 60 * 60 * 1000)) return tooMany(reply);
    tenant = db.prepare('SELECT * FROM tenants WHERE id = ?').get('tenant_fortis_01')
      || db.prepare('SELECT * FROM tenants LIMIT 1').get();
    if (!tenant) return reply.status(503).send({ success: false, error: 'Bookings are not available right now.' });
  }
  const isPublic = !suppliedKey;

  const b = request.body || {};
  const fullName = clip(b.fullName || b.full_name || b.name, 120);
  const phone = clip(b.phone || b.caller_phone, 30);
  const requirement = clip(b.requirement || b.customRequirement || b.notes || b.businessType || b.business_type, 2000);
  const demoDate = clip(b.demoDate || b.demo_date, 40);
  const demoTimeSlot = clip(b.demoTimeSlot || b.demo_time_slot || b.preferredTime || b.preferred_time, 60);
  const combinedPreferredTime = [demoDate, demoTimeSlot].filter(Boolean).join(' • ') || demoTimeSlot;

  if (!fullName || !phone) {
    return reply.status(400).send({
      success: false,
      error: 'Name and phone number are required.'
    });
  }

  const resolvedTenantId = tenant.isMaster ? 'tenant_fortis_01' : tenant.id;
  const id = `lead-${Date.now()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO leads (
      id, tenant_id, full_name, phone, email, business_name, business_type,
      requirement, demo_date, demo_time_slot,
      preferred_language, preferred_time, source, status, notes, metadata_json,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    resolvedTenantId,
    fullName,
    phone,
    clip(b.email, 160),
    clip(b.businessName || b.business_name || b.company, 160),
    clip(b.businessType || b.business_type || b.industry || 'voice_agent', 60),
    requirement,
    demoDate,
    demoTimeSlot,
    clip(b.preferredLanguage || b.preferred_language || b.language || 'Hinglish', 40),
    combinedPreferredTime,
    isPublic
      ? (['website_demo', 'website_contact'].includes(b.source) ? b.source : 'website_demo')
      : clip(b.source || (requireKey ? 'api_integration' : 'website_demo'), 40),
    isPublic ? 'new' : clip(b.status || 'new', 30),
    clip(b.notes || requirement, 2000),
    isPublic ? '{}' : JSON.stringify(b.metadata || {}).slice(0, 8000),
    now,
    now
  );

  const created = db.prepare('SELECT * FROM leads WHERE id = ?').get(id);
  return reply.status(201).send({
    success: true,
    message: 'Demo lead captured and synced successfully.',
    lead: formatLead(created)
  });
}

async function handleUpdateLead(request, reply) {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;

  const { id } = request.params;
  const { status, notes } = request.body || {};
  const existing = tenant.isMaster
    ? db.prepare('SELECT * FROM leads WHERE id = ?').get(id)
    : db.prepare('SELECT * FROM leads WHERE id = ? AND tenant_id = ?').get(id, tenant.id);
  if (!existing) {
    return reply.status(404).send({ success: false, error: 'Lead not found for this tenant.' });
  }

  const now = new Date().toISOString();
  if (tenant.isMaster) {
    db.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ?').run(
      status ?? existing.status,
      notes ?? existing.notes,
      now,
      id
    );
  } else {
    db.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ? AND tenant_id = ?').run(
      status ?? existing.status,
      notes ?? existing.notes,
      now,
      id,
      tenant.id
    );
  }

  const updated = db.prepare('SELECT * FROM leads WHERE id = ?').get(id);
  return { success: true, lead: formatLead(updated) };
}

async function handleDeleteLead(request, reply) {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;

  const { id } = request.params;
  const result = tenant.isMaster
    ? db.prepare('DELETE FROM leads WHERE id = ?').run(id)
    : db.prepare('DELETE FROM leads WHERE id = ? AND tenant_id = ?').run(id, tenant.id);
  return { success: true, deleted: result.changes > 0 };
}

fastify.get('/api/leads', handleListLeads);
fastify.post('/api/leads', (req, reply) => handleCreateLead(req, reply, false));
fastify.patch('/api/leads/:id', handleUpdateLead);
fastify.delete('/api/leads/:id', handleDeleteLead);

// Dental EMR / External CRM REST API aliases (/v1/leads - strict API key auth)
fastify.get('/v1/leads', handleListLeads);
fastify.post('/v1/leads', (req, reply) => handleCreateLead(req, reply, true));
fastify.patch('/v1/leads/:id', handleUpdateLead);

// 7. Speech Synthesis Endpoint (Neural TTS)
fastify.post('/api/voice/speak', async (request, reply) => {
  // Public (website demo), but each call costs AI credits: cap length and calls per visitor.
  if (overLimit('speak', request, 30, 60 * 60 * 1000)) return tooMany(reply);
  const { speaker, languageCode } = request.body || {};
  const text = clip((request.body || {}).text, 500);
  if (!text) return reply.status(400).send({ success: false, error: 'Text is required.' });
  const result = await EaseeNeuralEngine.synthesizeSpeech({ text, speaker: speaker || 'priya', languageCode });
  return result;
});

// 7b. Full Conversational Turn (LLM + Real Speech Synthesis)
fastify.post('/api/voice/turn', async (request, reply) => {
  const tenant = requireTenant(request, reply);
  if (!tenant) return reply;
  if (overLimit('turn', request, 120, 60 * 60 * 1000)) return tooMany(reply);
  const { messages, systemPrompt, speaker, languageCode } = request.body || {};
  const turnResult = await EaseeNeuralEngine.processTurn({ messages, systemPrompt });
  const audioResult = await EaseeNeuralEngine.synthesizeSpeech({
    text: turnResult.reply,
    speaker: speaker || 'priya',
    languageCode: languageCode || 'hi-IN'
  });

  return {
    reply: turnResult.reply,
    audioBase64: audioResult.audioBase64,
    latency: {
      llm: turnResult.latencyMs,
      tts: audioResult.latencyMs,
      total: turnResult.latencyMs + audioResult.latencyMs
    }
  };
});

// 8. WebSocket Streaming Telephony Bridge
fastify.get('/ws/live-call', { websocket: true }, (socket, req) => {
  fastify.log.info('Live WebRTC/Telephony audio stream connected');

  socket.on('message', async (message) => {
    try {
      const data = JSON.parse(message.toString());
      if (data.type === 'START_CALL') {
        socket.send(JSON.stringify({
          type: 'AGENT_SPEECH',
          text: 'Namaste! Main Priya hoon, doctor appointment ya inquiry ke liye main aapki kya sahayata kar sakti hoon?',
          latency: { stt: 175, llm: 255, tts: 215, total: 645 }
        }));
      } else if (data.type === 'CALLER_AUDIO_CHUNK' || data.type === 'CALLER_TEXT') {
        socket.send(JSON.stringify({
          type: 'AGENT_SPEECH',
          text: 'Haanji, Dr. Arvind Sharma kal morning OPD me 11:30 AM par available hain. Kya main aapka slot book kar doon?',
          latency: { stt: 180, llm: 240, tts: 220, total: 640 }
        }));
      }
    } catch (e) {
      // Non-JSON binary audio packet
    }
  });

  socket.on('close', () => {
    fastify.log.info('Telephony audio stream closed');
  });
});

// 9. Webhooks of the old EaSee Connects app (Meta / WhatsApp, Razorpay) may still arrive at this domain.
// Pass them on unchanged (same path, headers and exact body bytes, so signatures still verify)
// to the EaSee Connects app's new home, and hand its answer back.
const WEBHOOK_FORWARD_BASE = (process.env.WEBHOOK_FORWARD_BASE || 'https://web.easeeconnects.com').replace(/\/+$/, '');
const HOP_HEADERS = new Set(['host', 'connection', 'content-length', 'transfer-encoding', 'keep-alive', 'upgrade',
  'proxy-connection', 'te', 'trailer', 'accept-encoding', 'forwarded', 'x-real-ip']);

await fastify.register(async (wh) => {
  wh.removeAllContentTypeParsers();
  wh.addContentTypeParser('*', { parseAs: 'buffer', bodyLimit: 5 * 1024 * 1024 }, (req, body, done) => done(null, body));

  const forward = async (request, reply) => {
    const headers = {};
    for (const [k, v] of Object.entries(request.headers)) {
      if (HOP_HEADERS.has(k) || k.startsWith('x-forwarded-')) continue;
      headers[k] = Array.isArray(v) ? v.join(', ') : v;
    }
    headers['x-forwarded-for'] = request.ip;
    const init = { method: request.method, headers, redirect: 'manual', signal: AbortSignal.timeout(25000) };
    if (request.method !== 'GET' && request.method !== 'HEAD' && Buffer.isBuffer(request.body)) init.body = request.body;
    try {
      const upstream = await fetch(WEBHOOK_FORWARD_BASE + request.raw.url, init);
      const out = Buffer.from(await upstream.arrayBuffer());
      reply.status(upstream.status);
      const ct = upstream.headers.get('content-type');
      if (ct) reply.header('content-type', ct);
      return reply.send(out);
    } catch (err) {
      request.log.error({ err: err.message }, 'webhook forward failed');
      return reply.status(502).send({ error: 'Webhook receiver unavailable, please retry.' });
    }
  };
  wh.all('/webhooks', forward);
  wh.all('/webhooks/*', forward);
});

// 10. The website itself (the built React app in ../dist). Any other page address gets index.html,
// so /leads and the like work when opened directly.
const DIST_DIR = path.join(__dirname, '..', 'dist');
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  await fastify.register(fastifyStatic, {
    root: DIST_DIR,
    cacheControl: false, // set below: hashed files in /assets cached for a year, pages always rechecked
    setHeaders(res, filePath) {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      else if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    }
  });
  fastify.setNotFoundHandler((request, reply) => {
    const url = request.raw.url || '/';
    if ((request.method === 'GET' || request.method === 'HEAD') && !/^\/(api|v1|ws|webhooks)(\/|$|\?)/.test(url) && !path.extname(url.split('?')[0])) {
      reply.header('Cache-Control', 'no-cache');
      return reply.sendFile('index.html');
    }
    return reply.status(404).send({ success: false, error: 'Not found' });
  });
} else {
  console.warn('dist/ not found: run "npm run build" so the server can show the website.');
}

// Start the Server
const PORT = process.env.PORT || 5050;
try {
  await fastify.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`🚀 EaSee Mitra Backend Fastify Server running at http://localhost:${PORT}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
