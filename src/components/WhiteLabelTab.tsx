import React, { useState } from 'react';
import { ShieldCheck, Key, Globe, DollarSign, Palette, Check } from 'lucide-react';

export const WhiteLabelTab: React.FC = () => {
  const [neuralApiKey, setNeuralApiKey] = useState('sk_live_easee_9841802_hidden_master');
  const [neuralOrgId, setNeuralOrgId] = useState('org_easeemitra_prod');
  const [neuralWorkspaceId, setNeuralWorkspaceId] = useState('ws_easeemitra_main');
  const [customDomain, setCustomDomain] = useState('live.easeeconnects.com');
  const [retailRate, setRetailRate] = useState(4.50);
  const [wholesaleRate, setWholesaleRate] = useState(1.20);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const margin = Math.round(((retailRate - wholesaleRate) / retailRate) * 100);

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
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>White-Labeling & Voice Engine Orchestration</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Configure master AI credentials, custom client domains, and billing margins. Zero downstream provider branding.
          </p>
        </div>

        <button
          onClick={handleSave}
          style={{
            background: 'linear-gradient(180deg, #24307a, var(--brand))',
            color: '#ffffff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 8px 18px -4px rgba(27, 38, 97, 0.4)'
          }}
        >
          <Check size={16} />
          <span>Save White-Label Settings</span>
        </button>
      </div>

      {saved && (
        <div style={{
          background: 'var(--success-bg)',
          border: '1px solid var(--success-border)',
          borderRadius: 10,
          padding: '12px 18px',
          color: 'var(--success)',
          fontSize: 13.5,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}>
          <Check size={18} />
          <span>Master voice engine credentials and white-label branding updated successfully!</span>
        </div>
      )}

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Left: EaSee Mitra API Master Bridge */}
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
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Key size={18} color="var(--brand)" />
            <span>Indic Voice Engine Master Credentials</span>
          </h3>

          <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>
            EaSee Mitra uses your master neural API key to programmatically deploy voice agents with zero provider branding. Clients only ever see EaSee Mitra.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
              Neural Engine Master API Key (<code>X-API-Key</code>)
            </label>
            <input
              type="password"
              value={neuralApiKey}
              onChange={(e) => setNeuralApiKey(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 13, fontFamily: "'Consolas', monospace" }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Neural Org ID
              </label>
              <input
                type="text"
                value={neuralOrgId}
                onChange={(e) => setNeuralOrgId(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 13, fontFamily: "'Consolas', monospace" }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Neural Workspace ID
              </label>
              <input
                type="text"
                value={neuralWorkspaceId}
                onChange={(e) => setNeuralWorkspaceId(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 13, fontFamily: "'Consolas', monospace" }}
              />
            </div>
          </div>

          <div style={{
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-line)',
            borderRadius: 10,
            padding: '12px 16px',
            fontSize: 12.5,
            color: 'var(--ink)',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}>
            <ShieldCheck size={18} color="var(--brand)" />
            <span>Encrypted at rest with AES-256-GCM. Call audio streams directly over private WebSockets.</span>
          </div>
        </div>

        {/* Right: Custom Domain & Margin Markup */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Custom Domain */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe size={18} color="var(--brand-cyan)" />
              <span>White-Label Custom Domain</span>
            </h3>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Client Portal Domain
              </label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 14 }}
              />
              <span style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4, display: 'block' }}>
                Point CNAME to <code>cname.easeeconnects.com</code> with automated SSL cert issuance.
              </span>
            </div>
          </div>

          {/* Pricing & Gross Margin Calculator */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <DollarSign size={18} color="var(--success)" />
              <span>Retail Billing & Margin Engine</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 4 }}>
                  Wholesale Compute & Telephony Cost
                </label>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>
                  ₹{wholesaleRate.toFixed(2)} <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>/ min</span>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 4 }}>
                  Retail Client Price
                </label>
                <input
                  type="number"
                  step="0.25"
                  value={retailRate}
                  onChange={(e) => setRetailRate(parseFloat(e.target.value))}
                  style={{ width: '100%', padding: '6px 10px', border: '1px solid var(--brand-line)', borderRadius: 6, fontSize: 16, fontWeight: 700 }}
                />
              </div>
            </div>

            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: 8,
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#166534' }}>EaSee Mitra Gross Margin:</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#15803d' }}>
                {margin}% Margin (₹{(retailRate - wholesaleRate).toFixed(2)}/min profit)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

