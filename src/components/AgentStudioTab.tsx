import React, { useState } from 'react';
import { Save, Sparkles, Sliders, Volume2, Globe, FileText, Wrench, Check, ShieldAlert, Bot } from 'lucide-react';
import { VoiceAgent } from '../types';
import { NEURAL_VOICES } from '../data/mockData';

interface AgentStudioTabProps {
  agents: VoiceAgent[];
  activeAgent: VoiceAgent;
  onUpdateAgent: (updated: VoiceAgent) => void;
  onSaveDeployment: (agent: VoiceAgent) => void;
}

export const AgentStudioTab: React.FC<AgentStudioTabProps> = ({
  agents,
  activeAgent,
  onUpdateAgent,
  onSaveDeployment
}) => {
  const [agent, setAgent] = useState<VoiceAgent>(activeAgent);
  const [isSaving, setIsSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState(false);

  // Sync if parent activeAgent changes
  React.useEffect(() => {
    setAgent(activeAgent);
  }, [activeAgent]);

  const handleFieldChange = (field: keyof VoiceAgent, value: any) => {
    const updated = { ...agent, [field]: value };
    setAgent(updated);
    onUpdateAgent(updated);
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSuccessBanner(true);
      onSaveDeployment(agent);
      setTimeout(() => setSuccessBanner(false), 4000);
    }, 800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Bar with Agent Switcher and Save CTA */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ background: 'var(--brand-soft)', padding: 10, borderRadius: 10 }}>
            <Bot size={22} color="var(--brand)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>{agent.name}</h2>
              <span style={{
                background: 'var(--success-bg)',
                color: 'var(--success)',
                border: '1px solid var(--success-border)',
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 20
              }}>
                Neural Engine Connected
              </span>
            </div>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              Deployment ID: <code style={{ color: 'var(--brand-blue)' }}>{agent.neuralDeploymentId}</code> | Assigned DID: {agent.assignedNumber}
            </span>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          style={{
            background: 'linear-gradient(180deg, #24307a, var(--brand))',
            color: '#ffffff',
            border: 'none',
            padding: '10px 22px',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 8px 18px -4px rgba(27, 38, 97, 0.4)'
          }}
        >
          {isSaving ? (
            <span>Deploying Voice Pipeline...</span>
          ) : (
            <>
              <Save size={16} />
              <span>Save & Deploy Voice Pipeline</span>
            </>
          )}
        </button>
      </div>

      {successBanner && (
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
          <span>Agent configuration updated and synchronized with EaSee Mitra Indic Neural Engine!</span>
        </div>
      )}

      {/* Grid: Left Column (Prompts & Persona), Right Column (Voice & Telephony Parameters) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.95fr', gap: 24 }}>
        {/* Left: Persona & System Prompts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Persona Card */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={18} color="var(--brand)" />
              <span>Agent Identity & Clinical Persona</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                  Agent Display Name
                </label>
                <input
                  type="text"
                  value={agent.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid var(--brand-line)',
                    borderRadius: 9,
                    fontSize: 14,
                    color: 'var(--ink)',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                  Role & Department
                </label>
                <input
                  type="text"
                  value={agent.role}
                  onChange={(e) => handleFieldChange('role', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid var(--brand-line)',
                    borderRadius: 9,
                    fontSize: 14,
                    color: 'var(--ink)',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                    System Instructions & Conversational Prompt
                  </label>
                  <button
                    onClick={() => handleFieldChange('systemPrompt', `${agent.systemPrompt}\n\nClinical Rule: Confirm patient phone number before slot booking.`)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--brand-cyan)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <Sparkles size={12} />
                    <span>Insert Clinical Rule</span>
                  </button>
                </div>
                <textarea
                  rows={8}
                  value={agent.systemPrompt}
                  onChange={(e) => handleFieldChange('systemPrompt', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '1px solid var(--brand-line)',
                    borderRadius: 9,
                    fontSize: 13,
                    fontFamily: "'Consolas', monospace",
                    lineHeight: 1.5,
                    color: 'var(--ink)',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
                <span style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, display: 'block' }}>
                  Tip: Instruct the agent to speak in 1–2 sentences to optimize telephony roundtrip latency to ~650ms.
                </span>
              </div>
            </div>
          </div>

          {/* Tools & Function Calling */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wrench size={18} color="var(--brand-blue)" />
              <span>Function Calling & Integration Tools</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {agent.tools.map((tool) => (
                <div
                  key={tool.id}
                  style={{
                    border: '1px solid var(--brand-line)',
                    borderRadius: 10,
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: tool.enabled ? '#ffffff' : '#f8fafc'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}><code>{tool.name}</code></span>
                      <span style={{
                        fontSize: 10,
                        fontWeight: 700,
                        background: tool.method === 'GET' ? '#dbeafe' : '#fef3c7',
                        color: tool.method === 'GET' ? '#1e40af' : '#92400e',
                        padding: '2px 6px',
                        borderRadius: 4
                      }}>
                        {tool.method}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>{tool.description}</span>
                  </div>

                  <input
                    type="checkbox"
                    checked={tool.enabled}
                    onChange={(e) => {
                      const updatedTools = agent.tools.map(t => t.id === tool.id ? { ...t, enabled: e.target.checked } : t);
                      handleFieldChange('tools', updatedTools);
                    }}
                    style={{ width: 18, height: 18, accentColor: 'var(--brand)', cursor: 'pointer' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Voice Engine, Languages & Parameters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Voice Model Selector (EaSee Mitra Neural v2) */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Volume2 size={18} color="var(--brand-cyan)" />
              <span>Easee Neural Voice Engine</span>
            </h3>

            {/* Language Selection */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Primary Language & Code-Mixing Mode
              </label>
              <select
                value={agent.languageCode}
                onChange={(e) => {
                  const val = e.target.value;
                  const langName = e.target.options[e.target.selectedIndex].text;
                  handleFieldChange('languageCode', val);
                  handleFieldChange('language', langName);
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--brand-line)',
                  borderRadius: 9,
                  fontSize: 13.5,
                  background: '#ffffff',
                  color: 'var(--ink)'
                }}
              >
                <option value="hi-IN">Hindi + English Mixed (Hinglish - Telephony Optimized)</option>
                <option value="en-IN">Indian English (Natural Telephony Accent)</option>
                <option value="ta-IN">Tamil + English (Tanglish)</option>
                <option value="te-IN">Telugu (Telephony)</option>
                <option value="kn-IN">Kannada</option>
                <option value="mr-IN">Marathi</option>
                <option value="bn-IN">Bengali</option>
                <option value="gu-IN">Gujarati</option>
              </select>
            </div>

            {/* Voice Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
              {NEURAL_VOICES.map((v) => {
                const isSelected = agent.voiceName.startsWith(v.name);
                return (
                  <div
                    key={v.id}
                    onClick={() => handleFieldChange('voiceName', `${v.name} (Easee Neural v2)`)}
                    style={{
                      border: `1.5px solid ${isSelected ? 'var(--brand-cyan)' : 'var(--brand-line)'}`,
                      background: isSelected ? 'rgba(16, 176, 202, 0.05)' : '#ffffff',
                      borderRadius: 10,
                      padding: '12px 16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>{v.name}</span>
                        <span style={{ fontSize: 11, color: 'var(--muted)', background: 'var(--brand-soft)', padding: '2px 6px', borderRadius: 4 }}>
                          {v.gender}
                        </span>
                        {v.recommended && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand-blue)', background: '#e0f2fe', padding: '2px 6px', borderRadius: 4 }}>
                            Recommended
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{v.tone}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          alert(`Playing Easee Neural v2 sample voice for ${v.name}...`);
                        }}
                        style={{
                          background: 'none',
                          border: '1px solid var(--brand-line)',
                          padding: '4px 8px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          color: 'var(--brand)',
                          cursor: 'pointer'
                        }}
                      >
                        ▶ Sample
                      </button>
                      <div style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        border: `2px solid ${isSelected ? 'var(--brand-cyan)' : '#cbd5e1'}`,
                        background: isSelected ? 'var(--brand-cyan)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontSize: 11,
                        fontWeight: 700
                      }}>
                        {isSelected && '✓'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Telephony Latency & Conversational Tuning */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sliders size={18} color="var(--brand)" />
              <span>Conversational Latency & Telephony Tuning</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Latency Mode */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                  Latency Mode
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[
                    { id: 'ultra_fast', label: 'Ultra-Fast (~600ms)' },
                    { id: 'balanced', label: 'Balanced (~750ms)' },
                    { id: 'high_fidelity', label: 'High Fidelity' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleFieldChange('latencyMode', m.id)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        border: `1.5px solid ${agent.latencyMode === m.id ? 'var(--brand)' : 'var(--brand-line)'}`,
                        background: agent.latencyMode === m.id ? 'var(--brand-soft)' : '#ffffff',
                        color: agent.latencyMode === m.id ? 'var(--brand)' : 'var(--muted)',
                        cursor: 'pointer'
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Barge-in Sensitivity */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                    Barge-In / Interruption Sensitivity
                  </label>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--brand-blue)' }}>
                    {agent.interruptionSensitivity}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={agent.interruptionSensitivity}
                  onChange={(e) => handleFieldChange('interruptionSensitivity', parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--brand)' }}
                />
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                  Controls how quickly the agent stops speaking when caller talks over them.
                </span>
              </div>

              {/* Silence Threshold */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                    End-of-Speech Silence Detection
                  </label>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--brand-blue)' }}>
                    {agent.silenceThresholdMs} ms
                  </span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="1000"
                  step="50"
                  value={agent.silenceThresholdMs}
                  onChange={(e) => handleFieldChange('silenceThresholdMs', parseInt(e.target.value, 10))}
                  style={{ width: '100%', accentColor: 'var(--brand)' }}
                />
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                  Silence duration before agent treats caller turn as finished.
                </span>
              </div>

              {/* WhatsApp Omnichannel Sync */}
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
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
                    Easee Connects WhatsApp Dispatch
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                    Auto-sends booking summary & location map after call disconnects.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={agent.autoWhatsAppFollowup}
                  onChange={(e) => handleFieldChange('autoWhatsAppFollowup', e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: 'var(--brand)', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

