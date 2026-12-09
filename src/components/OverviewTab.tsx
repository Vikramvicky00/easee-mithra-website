import React from 'react';
import { PhoneCall, Clock, Zap, CheckCircle2, ShieldCheck, ArrowUpRight, MessageSquareCode } from 'lucide-react';
import { VoiceAgent, CallLog } from '../types';

interface OverviewTabProps {
  agents: VoiceAgent[];
  callLogs: CallLog[];
  onSelectAgent: (agent: VoiceAgent) => void;
  onGoToBench: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  agents,
  callLogs,
  onSelectAgent,
  onGoToBench
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1b2661 0%, #121a47 60%, #0a74a8 100%)',
        borderRadius: 16,
        padding: '28px 32px',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 680 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(16, 176, 202, 0.25)',
            border: '1px solid rgba(16, 176, 202, 0.4)',
            padding: '4px 10px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            color: '#38bdf8',
            marginBottom: 12
          }}>
            <ShieldCheck size={14} />
            <span>100% White-Label AI Voice Platform</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#ffffff', marginBottom: 8, letterSpacing: '-0.02em' }}>
            Empower your business with sub-second Indian AI Voice Agents
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.6, marginBottom: 18 }}>
            EaSee Mitra orchestrates high-speed Indic voice models with your clinic &amp; business workflows. Unbranded, telephony-ready, with automated WhatsApp follow-ups via Easee Connects.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={onGoToBench}
              style={{
                background: '#10b0ca',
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
                boxShadow: '0 8px 16px -4px rgba(16, 176, 202, 0.4)'
              }}
            >
              <Zap size={16} />
              <span>Launch Live Voice Bench</span>
            </button>
            <button
              onClick={() => alert('Opening Easee Connects WhatsApp Campaign Manager...')}
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                padding: '10px 18px',
                borderRadius: 10,
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <MessageSquareCode size={16} />
              <span>WhatsApp Integration</span>
            </button>
          </div>
        </div>

        {/* Ambient Badge */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 14,
          padding: '16px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          textAlign: 'right'
        }}>
          <span style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Connected Engines</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#ffffff' }}>Easee Neural Engine v2</span>
          <span style={{ fontSize: 12, color: '#38bdf8' }}>Latency: 645ms Turnaround</span>
        </div>
      </div>

      {/* KPI Tiles */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 16
      }}>
        {/* Metric 1 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Calls Handled
            </span>
            <div style={{ background: 'var(--brand-soft)', padding: 8, borderRadius: 10 }}>
              <PhoneCall size={18} color="var(--brand)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--display)', color: 'var(--ink)' }}>
              4,821
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>
              ↑ 18.4% this week
            </span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Inbound & Outbound Telephony</span>
        </div>

        {/* Metric 2 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Talk Time
            </span>
            <div style={{ background: 'var(--brand-soft)', padding: 8, borderRadius: 10 }}>
              <Clock size={18} color="var(--brand-blue)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--display)', color: 'var(--ink)' }}>
              12,450
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>minutes</span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Avg call duration: 1m 35s</span>
        </div>

        {/* Metric 3 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Avg Response Latency
            </span>
            <div style={{ background: 'rgba(16, 176, 202, 0.1)', padding: 8, borderRadius: 10 }}>
              <Zap size={18} color="var(--brand-cyan)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--display)', color: 'var(--ink)' }}>
              645
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-cyan)' }}>ms</span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>
            Indic STT: 175ms | Neural TTS: 215ms
          </span>
        </div>

        {/* Metric 4 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Containment Rate
            </span>
            <div style={{ background: 'var(--success-bg)', padding: 8, borderRadius: 10 }}>
              <CheckCircle2 size={18} color="var(--success)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--display)', color: 'var(--ink)' }}>
              91.4%
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>
              ↑ 3.8%
            </span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Resolved without human transfer</span>
        </div>
      </div>

      {/* Active Agents Grid */}
      <div style={{
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        borderRadius: 16,
        padding: 24,
        boxShadow: 'var(--shadow)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Active Voice Agents</h2>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>Configured on EaSee Mitra and deployed via EaSee Mitra Voice API</p>
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-blue)' }}>{agents.length} Agents Online</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          gap: 16
        }}>
          {agents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              style={{
                border: '1px solid var(--brand-line)',
                borderRadius: 12,
                padding: 18,
                background: '#ffffff',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: 12
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--brand-cyan)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = 'var(--shadow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--brand-line)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>{agent.name}</h3>
                  <span style={{ fontSize: 12, color: 'var(--brand-blue)', fontWeight: 600 }}>{agent.role}</span>
                </div>
                <span style={{
                  background: agent.status === 'deployed' ? 'var(--success-bg)' : 'var(--warning-bg)',
                  color: agent.status === 'deployed' ? 'var(--success)' : 'var(--warning)',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 20,
                  border: `1px solid ${agent.status === 'deployed' ? 'var(--success-border)' : 'var(--warning-border)'}`
                }}>
                  {agent.status === 'deployed' ? '● Live' : 'Draft'}
                </span>
              </div>

              <p style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {agent.description}
              </p>

              <div style={{
                background: 'var(--brand-soft)',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: 12,
                display: 'flex',
                justifyContent: 'space-between',
                color: 'var(--ink)',
                fontWeight: 600
              }}>
                <span>Voice: {agent.voiceName}</span>
                <span style={{ color: 'var(--brand-blue)' }}>{agent.language}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--muted)', paddingTop: 4 }}>
                <span>DID: {agent.assignedNumber}</span>
                <span style={{ color: 'var(--brand-cyan)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 3 }}>
                  Configure <ArrowUpRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

