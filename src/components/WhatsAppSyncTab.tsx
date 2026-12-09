import React, { useState } from 'react';
import { MessageSquare, Check, ArrowRight, Smartphone, Bell, Link2, ExternalLink } from 'lucide-react';

export const WhatsAppSyncTab: React.FC = () => {
  const [apiKey, setApiKey] = useState('ec_live_sec_8932018471920');
  const [whatsappNumber, setWhatsappNumber] = useState('+91 94441 23456');
  const [autoSendPostCall, setAutoSendPostCall] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState('appointment_confirmation_v2');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Banner */}
      <div style={{
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        borderRadius: 14,
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Easee Connects WhatsApp Integration</h2>
            <span style={{
              background: 'var(--success-bg)',
              color: 'var(--success)',
              border: '1px solid var(--success-border)',
              padding: '2px 8px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 700
            }}>
              Connected to easeeconnects.com
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Turn telephony calls into automated WhatsApp messaging loops: send appointment passes, location directions, and payment links.
          </p>
        </div>

        <a
          href="https://easeeconnects.com/"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-line)',
            color: 'var(--brand)',
            padding: '9px 16px',
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            textDecoration: 'none'
          }}
        >
          <span>Open Easee Connects</span>
          <ExternalLink size={14} />
        </a>
      </div>

      {/* Omnichannel Flow Diagram */}
      <div style={{
        background: 'linear-gradient(135deg, #1b2661 0%, #0a74a8 100%)',
        borderRadius: 16,
        padding: 24,
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        boxShadow: 'var(--shadow)'
      }}>
        <div style={{ textAlign: 'center', maxWidth: 200 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Smartphone size={22} color="#38bdf8" />
          </div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>1. Patient Telephony Call</div>
          <div style={{ fontSize: 11, color: '#cbd5e1' }}>Speaks with Priya Voice Agent in Hinglish</div>
        </div>

        <ArrowRight size={22} color="#38bdf8" />

        <div style={{ textAlign: 'center', maxWidth: 200 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Link2 size={22} color="#38bdf8" />
          </div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>2. EaSee Mitra Hook</div>
          <div style={{ fontSize: 11, color: '#cbd5e1' }}>Extracts slot, patient name & caller phone</div>
        </div>

        <ArrowRight size={22} color="#38bdf8" />

        <div style={{ textAlign: 'center', maxWidth: 200 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <MessageSquare size={22} color="#4ade80" />
          </div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>3. Easee Connects WhatsApp</div>
          <div style={{ fontSize: 11, color: '#cbd5e1' }}>Instantly delivers verified WhatsApp pass</div>
        </div>
      </div>

      {/* Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Left: Configuration */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 24,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 18
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>Easee Connects API Connection</h3>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
              Easee Connects Webhook Secret Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 13, fontFamily: "'Consolas', monospace" }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
              Verified WhatsApp Sender Phone Number
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 14 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
              Post-Call WhatsApp Template
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 13.5, background: '#ffffff' }}
            >
              <option value="appointment_confirmation_v2">Hospital Appointment Pass (Token + Map)</option>
              <option value="insurance_tpa_checklist">TPA Cashless Document Checklist</option>
              <option value="post_op_care_video">Post-Operative Care Video & Drop Schedule</option>
            </select>
          </div>

          <div style={{
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-line)',
            borderRadius: 10,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>Instant WhatsApp Post-Call Dispatch</div>
              <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Automatically trigger within 5 seconds of telephony call completion.</div>
            </div>
            <input
              type="checkbox"
              checked={autoSendPostCall}
              onChange={(e) => setAutoSendPostCall(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--brand)', cursor: 'pointer' }}
            />
          </div>

          <button
            onClick={() => alert('Easee Connects integration settings updated!')}
            style={{
              background: 'linear-gradient(180deg, #24307a, var(--brand))',
              color: '#ffffff',
              border: 'none',
              padding: '11px 18px',
              borderRadius: 8,
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Save Integration Settings
          </button>
        </div>

        {/* Right: Preview WhatsApp Message Card */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 24,
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 14 }}>
            Patient WhatsApp Preview
          </h3>

          <div style={{
            background: '#e5ddd5',
            borderRadius: 12,
            padding: 16,
            minHeight: 280,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end'
          }}>
            <div style={{
              background: '#ffffff',
              borderRadius: '10px 10px 10px 2px',
              padding: '12px 14px',
              maxWidth: '92%',
              boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
              fontSize: 13,
              lineHeight: 1.5,
              color: '#111827'
            }}>
              <p style={{ fontWeight: 700, color: 'var(--brand)', marginBottom: 6 }}>
                🏥 Easee Hospital — Appointment Confirmation
              </p>
              <p style={{ marginBottom: 6 }}>
                Dear <strong>Ramesh Gupta</strong>, your consultation appointment is confirmed:
              </p>
              <ul style={{ paddingLeft: 16, marginBottom: 8, fontSize: 12.5 }}>
                <li><strong>Doctor:</strong> Dr. Arvind Sharma</li>
                <li><strong>Slot:</strong> Tomorrow, 11:30 AM</li>
                <li><strong>Token #:</strong> OPD-42</li>
              </ul>
              <p style={{ fontSize: 12, color: '#4b5563', marginBottom: 10 }}>
                Please arrive 10 minutes prior to your slot for eye drops dilation.
              </p>
              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 8, display: 'flex', gap: 6 }}>
                <a href="#" style={{ fontSize: 12, color: 'var(--brand-blue)', fontWeight: 600, textDecoration: 'none' }}>
                  📍 View Google Maps Location
                </a>
              </div>
              <span style={{ fontSize: 10, color: '#9ca3af', display: 'block', textAlign: 'right', marginTop: 4 }}>
                11:43 AM ✓✓
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

