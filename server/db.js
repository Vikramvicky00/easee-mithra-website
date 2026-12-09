import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// DATABASE_PATH: keep the database OUTSIDE the app folder on the server, so a redeploy can't wipe it.
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(__dirname, 'data', 'easee_live.db');
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Client access keys are random; see scripts/tenant-key.js to issue or replace one.
export function newTenantKey() {
  return 'el_sec_' + crypto.randomBytes(24).toString('base64url');
}

export const db = new DatabaseSync(dbPath);

// Enable WAL mode for high concurrency
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    industry TEXT NOT NULL,
    wallet_balance INTEGER DEFAULT 5000,
    api_key TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS voice_agents (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    description TEXT,
    language TEXT NOT NULL,
    language_code TEXT NOT NULL,
    voice_name TEXT NOT NULL,
    voice_gender TEXT NOT NULL,
    voice_tone TEXT,
    system_prompt TEXT NOT NULL,
    temperature REAL DEFAULT 0.3,
    interruption_sensitivity REAL DEFAULT 0.75,
    silence_threshold_ms INTEGER DEFAULT 400,
    latency_mode TEXT DEFAULT 'ultra_fast',
    neural_deployment_id TEXT NOT NULL,
    status TEXT DEFAULT 'deployed',
    assigned_number TEXT,
    auto_whatsapp_followup INTEGER DEFAULT 1,
    tools_json TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS call_logs (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    caller_number TEXT NOT NULL,
    duration_seconds INTEGER NOT NULL,
    language TEXT NOT NULL,
    sentiment TEXT NOT NULL,
    sentiment_score REAL NOT NULL,
    extracted_data_json TEXT,
    transcript_json TEXT NOT NULL,
    audio_url TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS telephony_numbers (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    number TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    provider TEXT NOT NULL,
    assigned_agent_id TEXT,
    status TEXT DEFAULT 'active',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    caller_phone TEXT NOT NULL,
    business_type TEXT NOT NULL,
    action TEXT NOT NULL,
    booking_date TEXT NOT NULL,
    slot_time TEXT NOT NULL,
    language TEXT,
    status TEXT DEFAULT 'confirmed',
    whatsapp_status TEXT DEFAULT 'dispatched',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    business_name TEXT,
    business_type TEXT DEFAULT 'healthcare',
    requirement TEXT,
    demo_date TEXT,
    demo_time_slot TEXT,
    preferred_language TEXT DEFAULT 'Hinglish',
    preferred_time TEXT,
    source TEXT DEFAULT 'website_demo',
    status TEXT DEFAULT 'new',
    notes TEXT,
    metadata_json TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

// Ensure new demo lead columns exist on pre-existing databases
const leadCols = db.prepare('PRAGMA table_info(leads)').all().map(c => c.name);
for (const col of ['requirement', 'demo_date', 'demo_time_slot']) {
  if (!leadCols.includes(col)) {
    db.exec(`ALTER TABLE leads ADD COLUMN ${col} TEXT`);
  }
}

// Ensure Dental EMR / Clinic demo tenant exists for key-based login & leads API testing
const dentalTenantCheck = db.prepare('SELECT id FROM tenants WHERE id = ?').get('tenant_dental_emr_01');
if (!dentalTenantCheck) {
  const nowTs = new Date().toISOString();
  db.prepare(`
    INSERT INTO tenants (id, name, industry, wallet_balance, api_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run('tenant_dental_emr_01', 'Easee Dental EMR & Clinics', 'dental_emr', 7500, newTenantKey(), nowTs);
}

// Seed initial leads if leads table is empty
const leadsCount = db.prepare('SELECT COUNT(*) as count FROM leads').get();
if (leadsCount && leadsCount.count === 0) {
  const nowTs = new Date().toISOString();
  const insertLead = db.prepare(`
    INSERT INTO leads (
      id, tenant_id, full_name, phone, email, business_name, business_type,
      preferred_language, preferred_time, source, status, notes, metadata_json,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLead.run(
    'lead-1001',
    'tenant_fortis_01',
    'Dr. Ananya Deshmukh',
    '+91 98201 44510',
    'ananya@smiledentalcare.in',
    'SmileCraft Dental & EMR Clinic',
    'dental_emr',
    'Hindi + English (Hinglish)',
    'Tomorrow, 11:00 AM',
    'website_demo',
    'demo_scheduled',
    'Wants 24/7 AI voice receptionist synced with Dental EMR appointment slots and WhatsApp reminders.',
    JSON.stringify({ chairs: 4, emr: 'Easee Dental EMR' }),
    nowTs,
    nowTs
  );

  insertLead.run(
    'lead-1002',
    'tenant_fortis_01',
    'Vikramaditya Nair',
    '+91 99450 88219',
    'vikram@prestigeheights.co.in',
    'Prestige Heights Realty',
    'realestate',
    'English + Kannada',
    'Today, 04:30 PM',
    'website_demo',
    'new',
    'Looking for outbound site-visit qualification voice agent.',
    JSON.stringify({ monthly_calls: 3500 }),
    nowTs,
    nowTs
  );
}

// Seed default tenant and voice agents if empty
const countStmt = db.prepare('SELECT COUNT(*) as count FROM voice_agents');
const countResult = countStmt.get();

if (countResult && countResult.count === 0) {
  const now = new Date().toISOString();
  
  // 1. Default Tenant
  const insertTenant = db.prepare(`
    INSERT INTO tenants (id, name, industry, wallet_balance, api_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertTenant.run('tenant_fortis_01', 'Fortis Healthcare & Eye Clinics', 'healthcare', 4250, newTenantKey(), now);

  // 2. Default Voice Agents
  const insertAgent = db.prepare(`
    INSERT INTO voice_agents (
      id, tenant_id, name, role, description, language, language_code,
      voice_name, voice_gender, voice_tone, system_prompt, temperature,
      interruption_sensitivity, silence_threshold_ms, latency_mode,
      neural_deployment_id, status, assigned_number, auto_whatsapp_followup,
      tools_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAgent.run(
    'agent-priya-01',
    'tenant_fortis_01',
    'Priya — Clinical Receptionist',
    'OPD Appointment & Triage Desk',
    'Empathetic voice receptionist handling patient inquiries, appointment scheduling, and doctor availability in fluent Hinglish.',
    'Hindi + English Mixed (Hinglish)',
    'hi-IN',
    'Priya (Easee Neural v2)',
    'female',
    'Warm, empathetic, professional receptionist',
    `You are Priya, the friendly digital receptionist at Easee Eye & Multispecialty Hospital. Greet warmly, check doctor slots, confirm appointments and emergency triage.`,
    0.3,
    0.75,
    400,
    'ultra_fast',
    'el_dep_9841_live',
    'deployed',
    '+91 80 4719 3200',
    1,
    JSON.stringify([
      { id: 'tool-check-slot', name: 'check_doctor_calendar', endpoint: 'https://api.easeehospital.com/v1/emr/slots', method: 'GET', enabled: true },
      { id: 'tool-book-apt', name: 'book_opd_appointment', endpoint: 'https://api.easeehospital.com/v1/emr/appointments', method: 'POST', enabled: true }
    ]),
    now,
    now
  );

  insertAgent.run(
    'agent-rohan-02',
    'tenant_fortis_01',
    'Rohan — Insurance & TPA Counselor',
    'Cashless Mediclaim Inquiries',
    'Specialized voice agent explaining cashless hospitalisation eligibility, Star Health/Care Health TPA pre-authorization requirements.',
    'Indian English',
    'en-IN',
    'Rohan (Easee Neural v2)',
    'male',
    'Calm, articulate, authoritative financial counselor',
    `You are Rohan, Cashless Insurance & TPA Counselor at Easee Hospital. Help patients with cashless eligibility and pre-authorization.`,
    0.2,
    0.65,
    500,
    'balanced',
    'el_dep_4102_live',
    'deployed',
    '+91 80 4719 3201',
    1,
    JSON.stringify([
      { id: 'tool-verify-tpa', name: 'check_tpa_empanelment', endpoint: 'https://api.easeehospital.com/v1/insurance/verify', method: 'GET', enabled: true }
    ]),
    now,
    now
  );

  insertAgent.run(
    'agent-kavya-03',
    'tenant_fortis_01',
    'Kavya — Post-Op Followup & Medicine Care',
    'Automated Post-Surgery Check-in',
    'Outbound voice bot calling post-cataract surgery patients on Day 1 and Day 7 to check eye drop adherence and red flag symptoms.',
    'Tamil + English (Tanglish)',
    'ta-IN',
    'Kavya (Easee Neural v2)',
    'female',
    'Reassuring, caring, attentive nurse',
    `You are Sister Kavya from Easee Hospital Post-Operative Care. Check operated eye recovery and eye drop adherence.`,
    0.25,
    0.70,
    450,
    'ultra_fast',
    'el_dep_6719_live',
    'deployed',
    '+91 44 6902 1140',
    1,
    JSON.stringify([
      { id: 'tool-log-vitals', name: 'log_post_op_feedback', endpoint: 'https://api.easeehospital.com/v1/clinical/post-op', method: 'POST', enabled: true }
    ]),
    now,
    now
  );

  // 3. Default Numbers
  const insertNumber = db.prepare(`
    INSERT INTO telephony_numbers (id, tenant_id, number, type, provider, assigned_agent_id, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertNumber.run('num-1', 'tenant_fortis_01', '+91 80 4719 3200', 'Local Landline DID (Bengaluru)', 'Tata Tele Business SIP', 'agent-priya-01', 'active', now);
  insertNumber.run('num-2', 'tenant_fortis_01', '+91 80 4719 3201', 'Toll-Free 1800', 'Exotel Telephony Cloud', 'agent-rohan-02', 'active', now);
  insertNumber.run('num-3', 'tenant_fortis_01', '+91 44 6902 1140', 'Mobile Virtual Number (Chennai)', 'Twilio India SIP Trunk', 'agent-kavya-03', 'active', now);

  // 4. Default Call Log
  const insertCall = db.prepare(`
    INSERT INTO call_logs (
      id, tenant_id, agent_id, caller_number, duration_seconds, language,
      sentiment, sentiment_score, extracted_data_json, transcript_json, audio_url,
      status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCall.run(
    'call-98402-1101',
    'tenant_fortis_01',
    'agent-priya-01',
    '+91 98402 11982',
    132,
    'Hinglish',
    'positive',
    0.92,
    JSON.stringify({
      patientName: 'Ramesh Gupta',
      doctorRequested: 'Dr. Arvind Sharma',
      appointmentSlot: 'Tomorrow, 11:30 AM',
      complaint: 'Cataract follow-up & blurred vision',
      status: 'Confirmed & WhatsApp Sent'
    }),
    JSON.stringify([
      { speaker: 'agent', time: '00:01', text: 'Namaste! Welcome to Fortis Eye Center. Main Priya hoon, doctor appointment ya inquiry ke liye main aapki kya sahayata kar sakti hoon?' },
      { speaker: 'caller', time: '00:06', text: 'Haan Priya ji, Dr. Arvind Sharma ke paas cataract checkup kal mil sakta hai?' },
      { speaker: 'agent', time: '00:11', text: 'Haanji Ramesh ji, Dr. Arvind Sharma kal morning OPD me available hain. 11:30 AM ka slot open hai, kya main ye book kar doon?' },
      { speaker: 'caller', time: '00:18', text: 'Haan please 11:30 book kar dijiye.' },
      { speaker: 'agent', time: '00:23', text: 'Aapka appointment kal 11:30 AM confirm ho gaya hai. SMS aur WhatsApp par pass bhej diya hai.' }
    ]),
    'https://cdn.easeemitra.com/recordings/call-98402-1101.wav',
    'completed',
    now
  );
}

console.log('EaSee Mitra SQLite Database initialized at:', dbPath);

// Keys that were written in the source code in earlier versions are public: replace any still in use.
const PUBLISHED_KEYS = ['el_sec_9841802_live', 'el_sec_dental_emr_2026', 'el_sec_ayvas_live_9841'];
for (const old of PUBLISHED_KEYS) {
  const row = db.prepare('SELECT id FROM tenants WHERE api_key = ?').get(old);
  if (row) {
    db.prepare('UPDATE tenants SET api_key = ? WHERE id = ?').run(newTenantKey(), row.id);
    console.warn(`Tenant ${row.id} had a published access key; a new one was set (scripts/tenant-key.js shows how to issue one).`);
  }
}
