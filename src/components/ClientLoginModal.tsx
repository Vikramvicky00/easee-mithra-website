import React, { useState } from 'react';
import { X, Mail, Lock, Key, LogIn, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { EaseeLiveLogo } from './EaseeLiveLogo';
import { TenantSession } from '../types';

interface ClientLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (tenant: TenantSession) => void;
}

export const ClientLoginModal: React.FC<ClientLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [loginMode, setLoginMode] = useState<'key' | 'credentials'>('key');
  const [apiKey, setApiKey] = useState('');
  const [email, setEmail] = useState('demo@fortishealth.com');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  if (!isOpen) return null;

  const performLogin = async (payload: Record<string, unknown>) => {
    setIsLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.tenant) {
        throw new Error(data.error || 'Authentication failed');
      }
      onLoginSuccess(data.tenant);
      onClose();
    } catch (err: any) {
      setAuthError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginMode === 'key') {
      if (!apiKey.trim()) {
        setAuthError('Please enter your Tenant API / Access Key');
        return;
      }
      performLogin({ apiKey: apiKey.trim() });
    } else {
      if (!email.trim()) {
        setAuthError('Please enter your work email or phone number');
        return;
      }
      performLogin({ email: email.trim(), password });
    }
  };

  const handleDemoSignIn = () => {
    performLogin({ demo: true });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(12, 18, 48, 0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: 22,
          boxShadow: '0 24px 60px -12px rgba(12, 18, 48, 0.35), 0 0 0 1px rgba(27, 38, 97, 0.08)',
          maxWidth: 450,
          width: '100%',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Modal Top Bar */}
        <div style={{
          padding: '22px 28px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--line)'
        }}>
          <EaseeLiveLogo size="sm" showSubtitle={true} />
          <button
            onClick={onClose}
            aria-label="Close login dialog"
            style={{
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              borderRadius: 8,
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--muted)',
              cursor: 'pointer',
              transition: 'all .15s'
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '22px 28px 26px' }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', marginBottom: 6 }}>
              Client Portal Login
            </h3>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
              Sign in with your Tenant Access Key (Dental EMR / Clinic / CRM) or work credentials to manage voice agents and leads.
            </p>
          </div>

          {/* Auth Mode Switcher */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 6,
            background: 'var(--bg-soft)',
            padding: 4,
            borderRadius: 10,
            border: '1px solid var(--line)',
            marginBottom: 16
          }}>
            <button
              type="button"
              onClick={() => { setLoginMode('key'); setAuthError(''); }}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: 'none',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                background: loginMode === 'key' ? '#ffffff' : 'transparent',
                color: loginMode === 'key' ? 'var(--brand)' : 'var(--muted)',
                boxShadow: loginMode === 'key' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              <Key size={14} />
              <span>Access Key Login</span>
            </button>
            <button
              type="button"
              onClick={() => { setLoginMode('credentials'); setAuthError(''); }}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: 'none',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                background: loginMode === 'credentials' ? '#ffffff' : 'transparent',
                color: loginMode === 'credentials' ? 'var(--brand)' : 'var(--muted)',
                boxShadow: loginMode === 'credentials' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              <Mail size={14} />
              <span>Email &amp; Password</span>
            </button>
          </div>

          {authError && (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              padding: '9px 14px',
              borderRadius: 9,
              fontSize: 12.5,
              marginBottom: 14
            }}>
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {loginMode === 'key' ? (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                    Tenant API / Access Key (<code>X-API-Key</code>)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Key
                      size={16}
                      color="var(--muted)"
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter access key"
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
                        borderRadius: 10,
                        border: '1px solid var(--brand-line)',
                        fontSize: 13.5,
                        fontFamily: "'Consolas', monospace",
                        color: 'var(--ink)',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                    Work Email or Registered Phone
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail
                      size={16}
                      color="var(--muted)"
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@yourbusiness.com"
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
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

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink)' }}>Password</label>
                    <a
                      href="#contact"
                      onClick={(e) => {
                        e.preventDefault();
                        alert('Password reset link sent to your administrator.');
                      }}
                      style={{ fontSize: 11.5, color: 'var(--brand-cyan)', textDecoration: 'none', fontWeight: 600 }}
                    >
                      Forgot password?
                    </a>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock
                      size={16}
                      color="var(--muted)"
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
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
              </>
            )}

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
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 14px rgba(16, 176, 202, 0.35)',
                marginTop: 4
              }}
            >
              <LogIn size={16} />
              <span>{isLoading ? 'Verifying Key & Signing In...' : (loginMode === 'key' ? 'Sign In with Access Key' : 'Sign In to Dashboard')}</span>
            </button>
          </form>

          {/* Quick Demo Access Bar */}
          <div style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--line)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            alignItems: 'center'
          }}>
            <button
              type="button"
              onClick={handleDemoSignIn}
              style={{
                background: 'var(--brand-soft)',
                border: '1px solid var(--brand-line)',
                color: 'var(--brand)',
                fontSize: 12.5,
                fontWeight: 600,
                padding: '8px 16px',
                borderRadius: 8,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                width: '100%',
                justifyContent: 'center'
              }}
            >
              <CheckCircle2 size={14} color="var(--brand-cyan)" />
              <span>Instant Client Demo Access (1-Click)</span>
            </button>
            <span style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={12} color="var(--success)" />
              Protected by Easee Key Auth &amp; Enterprise SSO
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
