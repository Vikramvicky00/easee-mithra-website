import React from 'react';
import { Plus, Wallet, Activity, Building2, ChevronDown, ArrowLeft } from 'lucide-react';
import { EaseeLiveLogo } from './EaseeLiveLogo';

interface HeaderProps {
  onNewAgent: () => void;
  activeTenant: string;
  setActiveTenant: (tenant: string) => void;
  walletBalance: number;
  onBackToWebsite?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNewAgent,
  activeTenant,
  walletBalance,
  onBackToWebsite
}) => {
  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid var(--brand-line)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 12px rgba(15, 23, 42, 0.04)'
    }}>
      <div style={{
        maxWidth: 1440,
        margin: '0 auto',
        padding: '0 24px',
        height: 74,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand Logo & Tenant Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {/* Official EaSee LIVE Brand Lockup matching EaSee Connects */}
          <EaseeLiveLogo size="md" showSubtitle={true} />

          <div style={{ height: 32, width: 1, background: 'var(--brand-line)' }} />

          {/* Multi-Tenant Switcher */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-line)',
            padding: '7px 14px',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--brand)',
            cursor: 'pointer'
          }}>
            <Building2 size={16} color="var(--brand-blue)" />
            <span>{activeTenant}</span>
            <ChevronDown size={14} color="var(--muted)" />
          </div>

          {/* Engine Connectivity Status */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            background: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            padding: '5px 12px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--success)'
          }}>
            <span className="pinging" style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'var(--success)',
              display: 'inline-block'
            }} />
            <Activity size={13} />
            <span>Easee Indic Neural Engine (Live)</span>
          </div>
        </div>

        {/* Right Actions: Wallet & CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Credit Wallet */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            padding: '6px 14px',
            borderRadius: 10,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <Wallet size={16} color="var(--brand-blue)" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Available Credits</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              onClick={() => alert('Credit Recharge: ₹5,000 / ₹15,000 / ₹50,000 packs with GST invoice available.')}
              style={{
                background: 'var(--brand-soft)',
                border: '1px solid var(--brand-line)',
                color: 'var(--brand)',
                fontSize: 11,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 7,
                cursor: 'pointer',
                marginLeft: 4
              }}
            >
              + Add
            </button>
          </div>

          {/* Back to Website Button */}
          {onBackToWebsite && (
            <button
              onClick={onBackToWebsite}
              style={{
                background: '#ffffff',
                border: '1px solid var(--brand-line)',
                color: 'var(--brand)',
                padding: '9px 15px',
                borderRadius: 11,
                fontWeight: 600,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <ArrowLeft size={15} />
              <span>View Website</span>
            </button>
          )}

          {/* Create Voice Agent CTA */}
          <button
            onClick={onNewAgent}
            style={{
              background: 'linear-gradient(180deg, #24307a, var(--brand))',
              color: '#ffffff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: 11,
              fontWeight: 600,
              fontSize: 13.5,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              boxShadow: '0 8px 20px -4px rgba(27, 38, 97, 0.35)',
              transition: 'transform 0.15s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Create Voice Agent</span>
          </button>
        </div>
      </div>
    </header>
  );
};
