import React, { useState } from 'react';
import { Key, Lock, ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import { EaseeLiveLogo } from './EaseeLiveLogo';
import { LeadsTab } from './LeadsTab';
import { BookDemoModal } from './BookDemoModal';
import { DemoLead, TenantSession } from '../types';

interface LeadsPortalPageProps {
  onBackToWebsite: () => void;
}

const SESSION_KEY_STORAGE = 'easee_leads_access_key';
const SESSION_TENANT_STORAGE = 'easee_leads_tenant';

// "Keep me signed in" keeps the login in localStorage (stays until Log out); otherwise only for this tab.
const readSaved = (k: string) => localStorage.getItem(k) || sessionStorage.getItem(k) || '';

export const LeadsPortalPage: React.FC<LeadsPortalPageProps> = ({ onBackToWebsite }) => {
  const [accessKeyInput, setAccessKeyInput] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [activeKey, setActiveKey] = useState<string>(() => readSaved(SESSION_KEY_STORAGE));
  const [tenantName, setTenantName] = useState<string>(() => readSaved(SESSION_TENANT_STORAGE) || 'EaSee Mitra — Demo Leads Portal');
  const [leads, setLeads] = useState<DemoLead[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBookDemoModal, setShowBookDemoModal] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = accessKeyInput.trim();
    if (!trimmed) {
      setError('Please enter your Access Key.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: trimmed })
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.tenant) {
        throw new Error(data.error || 'Invalid access key.');
      }

      const tenant: TenantSession = data.tenant;
      const store = rememberMe ? localStorage : sessionStorage;
      store.setItem(SESSION_KEY_STORAGE, tenant.api_key);
      store.setItem(SESSION_TENANT_STORAGE, tenant.name);
      setActiveKey(tenant.api_key);
      setTenantName(tenant.name);
      setAccessKeyInput('');
    } catch (err: any) {
      setError(err.message || 'Invalid access key. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLock = () => {
    for (const store of [localStorage, sessionStorage]) {
      store.removeItem(SESSION_KEY_STORAGE);
      store.removeItem(SESSION_TENANT_STORAGE);
    }
    setActiveKey('');
    setLeads([]);
  };

  if (!activeKey) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8fbff 0%, #eef6fb 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}>
        <div style={{
          background: '#ffffff',
          borderRadius: 22,
          border: '1px solid var(--brand-line)',
          boxShadow: 'var(--shadow-lg)',
          maxWidth: 420,
          width: '100%',
          padding: 32
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
            <EaseeLiveLogo size="md" showSubtitle={true} />
            <button
              onClick={onBackToWebsite}
              style={{
                background: 'var(--bg-soft)',
                border: '1px solid var(--line)',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--ink)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5
              }}
            >
              <ArrowLeft size={14} />
              <span>Home</span>
            </button>
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-line)',
            color: 'var(--brand)',
            fontSize: 11.5,
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: 20,
            marginBottom: 10
          }}>
            <Lock size={12} color="var(--brand-cyan)" />
            <span>/leads Access Portal</span>
          </div>

          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)', marginBottom: 6 }}>
            Enter Access Key
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 20 }}>
            Sign in with your EaSee Mitra Leads Access Key to view and manage all candidates who booked a demo.
          </p>

          {error && (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              padding: '9px 14px',
              borderRadius: 9,
              fontSize: 12.5,
              marginBottom: 14
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* lets the browser's password manager offer to save and fill the password */}
            <input type="text" name="username" autoComplete="username" value="EaSee Live leads" readOnly hidden />
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Access Key
              </label>
              <div style={{ position: 'relative' }}>
                <Key
                  size={16}
                  color="var(--muted)"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="password"
                  value={accessKeyInput}
                  onChange={(e) => setAccessKeyInput(e.target.value)}
                  placeholder="Enter access key"
                  name="password"
                  autoComplete="current-password"
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '11px 14px 11px 38px',
                    borderRadius: 10,
                    border: '1px solid var(--brand-line)',
                    fontSize: 14,
                    color: 'var(--ink)',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink)', cursor: 'pointer', marginTop: -4 }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: '#10b0ca' }}
              />
              <span>Keep me signed in on this device</span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                background: 'linear-gradient(180deg, #12c4e2, #10b0ca)',
                color: '#ffffff',
                border: 'none',
                padding: '12px',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                cursor: isLoading ? 'wait' : 'pointer',
                boxShadow: '0 4px 14px rgba(16, 176, 202, 0.35)'
              }}
            >
              {isLoading ? 'Verifying Key...' : 'Unlock /leads Portal'}
            </button>
          </form>

          <div style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--line)',
            fontSize: 11.5,
            color: 'var(--muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5
          }}>
            <ShieldCheck size={13} color="var(--success)" />
            <span>Protected by EaSee Mitra Key Authentication</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-soft)', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid var(--brand-line)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: 1440,
          margin: '0 auto',
          padding: '0 24px',
          height: 70,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <EaseeLiveLogo size="md" showSubtitle={true} />
            <span style={{
              background: 'var(--brand-soft)',
              border: '1px solid var(--brand-line)',
              color: 'var(--brand)',
              fontSize: 12,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 99
            }}>
              /leads Portal
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={onBackToWebsite}
              style={{
                background: '#ffffff',
                border: '1px solid var(--brand-line)',
                color: 'var(--brand)',
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <ArrowLeft size={14} />
              <span>Back to Website</span>
            </button>
            <button
              onClick={handleLock}
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <LogOut size={14} />
              <span>Lock / Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: 1440, width: '100%', margin: '0 auto', padding: '24px' }}>
        <LeadsTab
          tenantName={tenantName}
          tenantApiKey={activeKey}
          onUnauthorized={() => { handleLock(); setError('Your saved sign-in no longer works. Please enter the access key again.'); }}
          leads={leads}
          onLeadsChange={setLeads}
          onOpenBookDemo={() => setShowBookDemoModal(true)}
        />
      </main>

      <BookDemoModal
        isOpen={showBookDemoModal}
        onClose={() => setShowBookDemoModal(false)}
        onLeadCreated={(lead) => setLeads(prev => [lead, ...prev])}
      />
    </div>
  );
};
