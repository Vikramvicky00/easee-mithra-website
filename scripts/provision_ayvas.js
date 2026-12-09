import { db, newTenantKey } from '../server/db.js';

const now = new Date().toISOString();

// 1. Insert/Update Ayvas Eye Hospital Tenant
const tenantStmt = db.prepare(`
  INSERT INTO tenants (id, name, industry, wallet_balance, api_key, created_at)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    industry = excluded.industry,
    wallet_balance = excluded.wallet_balance
`);
tenantStmt.run('tenant_ayvas_eye_01', 'Ayvas Eye Hospital', 'ophthalmology', 10000, newTenantKey(), now);

// 2. Insert/Update Ayvas Dedicated Trilingual Agent
const agentStmt = db.prepare(`
  INSERT INTO voice_agents (
    id, tenant_id, name, role, description, language, language_code,
    voice_name, voice_gender, voice_tone, system_prompt, temperature,
    interruption_sensitivity, silence_threshold_ms, latency_mode,
    neural_deployment_id, status, assigned_number, auto_whatsapp_followup,
    tools_json, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    role = excluded.role,
    description = excluded.description,
    language = excluded.language,
    language_code = excluded.language_code,
    voice_name = excluded.voice_name,
    system_prompt = excluded.system_prompt,
    assigned_number = excluded.assigned_number,
    tools_json = excluded.tools_json,
    updated_at = excluded.updated_at
`);

const ayvasPrompt = `You are Priya, the AI front desk receptionist at Ayvas Eye Hospital.
You speak fluent Telugu, English, and Hindi.
RULES:
1. Greet the patient politely: 'నమస్కారం! Ayvas Eye Hospital కి స్వాగతం. How may I assist your doctor appointment today?'
2. Auto-detect the patient's language (Telugu, English, or Hindi) and continue the conversation in that same language.
3. Check doctor OPD availability from Easee EMR:
   - Morning OPD: 09:00 AM to 01:00 PM (Monday to Saturday)
   - Evening OPD: 02:00 PM to 05:00 PM (Monday to Saturday)
   - Specialists: Dr. Arvind Sharma (Cataract, Cornea & Refractive) and Dr. Meenakshi Sundaram (Retina & Glaucoma).
4. Inquire about the complaint (Cataract, eye checkup, vision blur, glasses, or followup).
5. Confirm appointment date and preferred slot. Once agreed, extract Name and Phone, then book via Easee EMR.
6. For emergencies (sudden vision loss, chemical burn), direct immediately to 24/7 Casualty.`;

const ayvasTools = [
  {
    id: 'tool-emr-slots',
    name: 'check_ayvas_emr_slots',
    description: 'Queries Easee EMR calendar for real-time doctor appointment slots',
    endpoint: 'http://localhost:3000/app-bookings/slots',
    method: 'GET',
    enabled: true
  },
  {
    id: 'tool-emr-book',
    name: 'book_ayvas_emr_appointment',
    description: 'Inserts confirmed appointment into Ayvas Eye Hospital Easee EMR database and sends WhatsApp pass',
    endpoint: 'http://localhost:5050/api/integrations/booking',
    method: 'POST',
    enabled: true
  }
];

agentStmt.run(
  'agent-ayvas-reception',
  'tenant_ayvas_eye_01',
  'Priya — Ayvas Receptionist',
  'Trilingual OPD Desk (Telugu / English / Hindi)',
  'Official front desk voice agent for Ayvas Eye Hospital. Manages patient inquiries, queries Easee EMR doctor schedules, and confirms appointments in Telugu, English, and Hindi.',
  'Telugu + English + Hindi (Trilingual)',
  'te-IN',
  'Priya / Kavitha (Easee Neural v3)',
  'female',
  'Polite, warm, medical receptionist',
  ayvasPrompt,
  0.25,
  0.75,
  400,
  'ultra_fast',
  'el_dep_ayvas_live_01',
  'deployed',
  '+91 40 4821 7700',
  1,
  JSON.stringify(ayvasTools),
  now,
  now
);

// 3. Insert Dedicated Number for Ayvas
const numStmt = db.prepare(`
  INSERT INTO telephony_numbers (id, tenant_id, number, type, provider, assigned_agent_id, status, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(number) DO UPDATE SET
    assigned_agent_id = excluded.assigned_agent_id,
    tenant_id = excluded.tenant_id,
    status = 'active'
`);
numStmt.run(
  'num-ayvas-dedicated',
  'tenant_ayvas_eye_01',
  '+91 40 4821 7700',
  'Dedicated AI Reception DID (Hyderabad / Pan-India)',
  'Tata Tele Business SIP / Exotel Cloud',
  'agent-ayvas-reception',
  'active',
  now
);

console.log('✅ Ayvas Eye Hospital dedicated AI Voice Receptionist & Number provisioned successfully in database!');
process.exit(0);

