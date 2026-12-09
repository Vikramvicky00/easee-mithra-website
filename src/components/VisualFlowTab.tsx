import React, { useState } from 'react';
import { GitBranch, Play, Plus, MessageSquare, Wrench, CheckCircle2, PhoneForwarded, PhoneOff, ArrowDown } from 'lucide-react';
import { FlowNode } from '../types';
import { INITIAL_FLOW_NODES } from '../data/mockData';

export const VisualFlowTab: React.FC = () => {
  const [nodes, setNodes] = useState<FlowNode[]>(INITIAL_FLOW_NODES);
  const [selectedNode, setSelectedNode] = useState<FlowNode>(INITIAL_FLOW_NODES[0]);
  const [simRunning, setSimRunning] = useState(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);

  const getNodeIcon = (type: FlowNode['type']) => {
    switch (type) {
      case 'greeting': return <MessageSquare size={16} color="var(--brand)" />;
      case 'intent': return <GitBranch size={16} color="var(--brand-blue)" />;
      case 'condition': return <GitBranch size={16} color="var(--warning)" />;
      case 'tool_call': return <Wrench size={16} color="var(--brand-cyan)" />;
      case 'whatsapp': return <CheckCircle2 size={16} color="var(--success)" />;
      case 'handoff': return <PhoneForwarded size={16} color="var(--danger)" />;
      case 'end': return <PhoneOff size={16} color="var(--muted)" />;
    }
  };

  const runLoopTalkTest = () => {
    setSimRunning(true);
    setSimLogs(['[LoopTalk] Starting AI Caller Simulation: "Anxious Elderly Patient seeking Cataract Doctor"...']);
    
    setTimeout(() => {
      setSimLogs(prev => [...prev, 'Caller: "Priya ji, mujhe 3 din se aankh me severe pain hai aur blur lag raha hai."']);
    }, 700);

    setTimeout(() => {
      setSimLogs(prev => [...prev, 'Agent [Intent Evaluated]: Severe Eye Pain flagged -> Red Flag Triage triggered.']);
    }, 1400);

    setTimeout(() => {
      setSimLogs(prev => [...prev, 'Agent: "Aap bilkul chinta mat kijiye. Main turant hamare duty ophthalmologist ko call transfer kar rahi hoon."']);
    }, 2100);

    setTimeout(() => {
      setSimLogs(prev => [...prev, 'System: Warm Transfer initiated to Duty Room (+91 80 4719 3299). Containment flagged as Escalated.']);
      setSimRunning(false);
    }, 2800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top action header */}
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
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Visual Conversation Flow Builder (Dograh Engine)</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Map multi-turn conversational paths, deterministic condition branches, and automated Easee Connects WhatsApp webhooks.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={runLoopTalkTest}
            disabled={simRunning}
            style={{
              background: 'linear-gradient(180deg, #12c4e2, var(--brand-cyan))',
              color: '#ffffff',
              border: 'none',
              padding: '9px 18px',
              borderRadius: 9,
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 6px 14px -3px rgba(16, 176, 202, 0.4)'
            }}
          >
            <Play size={15} fill="#ffffff" />
            <span>{simRunning ? 'Simulating Caller...' : 'Run LoopTalk Stress Test'}</span>
          </button>
          <button
            onClick={() => alert('New step node added to conversational canvas.')}
            style={{
              background: '#ffffff',
              border: '1px solid var(--brand-line)',
              color: 'var(--brand)',
              padding: '9px 16px',
              borderRadius: 9,
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <Plus size={15} />
            <span>Add Step Node</span>
          </button>
        </div>
      </div>

      {/* Simulator Log if running */}
      {simLogs.length > 0 && (
        <div style={{
          background: '#0f172a',
          color: '#e2e8f0',
          borderRadius: 12,
          padding: '16px 20px',
          fontFamily: "'Consolas', monospace",
          fontSize: 12.5,
          lineHeight: 1.6,
          boxShadow: 'var(--shadow)'
        }}>
          <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: 8 }}>⚡ LoopTalk AI-to-AI Stress Test Trace:</div>
          {simLogs.map((log, i) => (
            <div key={i} style={{ color: log.startsWith('Caller') ? '#fcd34d' : log.startsWith('Agent') ? '#67e8f9' : '#94a3b8' }}>
              {log}
            </div>
          ))}
        </div>
      )}

      {/* Canvas Split: Node Pipeline & Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Node Pipeline */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 24,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12
        }}>
          {nodes.map((node, index) => {
            const isSelected = selectedNode.id === node.id;
            return (
              <React.Fragment key={node.id}>
                <div
                  onClick={() => setSelectedNode(node)}
                  style={{
                    width: '100%',
                    border: `1.5px solid ${isSelected ? 'var(--brand-cyan)' : 'var(--brand-line)'}`,
                    borderRadius: 12,
                    padding: '14px 18px',
                    background: isSelected ? 'rgba(16, 176, 202, 0.04)' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? '0 4px 14px rgba(16, 176, 202, 0.15)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ background: 'var(--brand-soft)', padding: 6, borderRadius: 8 }}>
                        {getNodeIcon(node.type)}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>{node.title}</span>
                    </div>
                    <span style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: 12,
                      background: 'var(--brand-soft)',
                      color: 'var(--brand)'
                    }}>
                      {node.type}
                    </span>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--text)', marginBottom: 6 }}>{node.description}</p>
                  <div style={{
                    fontSize: 11.5,
                    fontFamily: "'Consolas', monospace",
                    background: '#f8fafc',
                    padding: '6px 10px',
                    borderRadius: 6,
                    color: 'var(--muted)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {node.content}
                  </div>
                </div>

                {index < nodes.length - 1 && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--brand-blue)' }}>
                    <ArrowDown size={18} strokeWidth={2.5} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Node Inspector */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--brand-line)',
          borderRadius: 14,
          padding: 24,
          boxShadow: 'var(--shadow-sm)',
          height: 'fit-content'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>Node Inspector</h3>
            <span style={{ fontSize: 12, color: 'var(--brand-blue)', fontWeight: 600 }}>ID: {selectedNode.id}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Step Title
              </label>
              <input
                type="text"
                value={selectedNode.title}
                onChange={(e) => {
                  const updated = { ...selectedNode, title: e.target.value };
                  setSelectedNode(updated);
                  setNodes(nodes.map(n => n.id === updated.id ? updated : n));
                }}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  border: '1px solid var(--brand-line)',
                  borderRadius: 8,
                  fontSize: 13.5
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Step Classification
              </label>
              <select
                value={selectedNode.type}
                onChange={(e) => {
                  const updated = { ...selectedNode, type: e.target.value as FlowNode['type'] };
                  setSelectedNode(updated);
                  setNodes(nodes.map(n => n.id === updated.id ? updated : n));
                }}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  border: '1px solid var(--brand-line)',
                  borderRadius: 8,
                  fontSize: 13.5,
                  background: '#ffffff'
                }}
              >
                <option value="greeting">Greeting / Persona Opening</option>
                <option value="intent">Intent Classification</option>
                <option value="tool_call">Tool / API Webhook Call</option>
                <option value="condition">Conditional Branching</option>
                <option value="whatsapp">Easee Connects WhatsApp Dispatch</option>
                <option value="handoff">Emergency Human Transfer</option>
                <option value="end">Hangup / Signoff</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Instruction / Tool Payload Specification
              </label>
              <textarea
                rows={5}
                value={selectedNode.content}
                onChange={(e) => {
                  const updated = { ...selectedNode, content: e.target.value };
                  setSelectedNode(updated);
                  setNodes(nodes.map(n => n.id === updated.id ? updated : n));
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid var(--brand-line)',
                  borderRadius: 8,
                  fontSize: 13,
                  fontFamily: "'Consolas', monospace",
                  lineHeight: 1.45
                }}
              />
            </div>

            <button
              onClick={() => alert(`Node ${selectedNode.title} changes saved to conversation engine!`)}
              style={{
                background: 'linear-gradient(180deg, #24307a, var(--brand))',
                color: '#ffffff',
                border: 'none',
                padding: '10px 16px',
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Update Node Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

