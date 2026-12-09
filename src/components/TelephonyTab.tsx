import React, { useState } from 'react';
import { Phone, Plus, ShieldCheck, Radio, Check, Server, RefreshCw } from 'lucide-react';
import { TelephonyNumber, VoiceAgent } from '../types';
import { INITIAL_TELEPHONY_NUMBERS } from '../data/mockData';

interface TelephonyTabProps {
  agents: VoiceAgent[];
}

export const TelephonyTab: React.FC<TelephonyTabProps> = ({ agents }) => {
  const [numbers, setNumbers] = useState<TelephonyNumber[]>(INITIAL_TELEPHONY_NUMBERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDid, setNewDid] = useState('+91 80 4719 3205');
  const [selectedProvider, setSelectedProvider] = useState<'Exotel' | 'Twilio' | 'Tata Smartflo'>('Exotel');
  const [assignedAgentId, setAssignedAgentId] = useState(agents[0]?.id || '');

  const handleAddNumber = () => {
    const agent = agents.find(a => a.id === assignedAgentId);
    const newEntry: TelephonyNumber = {
      id: `did-${Date.now()}`,
      phoneNumber: newDid,
      provider: selectedProvider,
      agentId: assignedAgentId,
      agentName: agent ? agent.name : 'Unassigned',
      type: 'Bidirectional',
      status: 'active',
      monthlyRent: 850
    };
    setNumbers([...numbers, newEntry]);
    setShowAddModal(false);
  };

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
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Indian Virtual DIDs & BYOT Telephony Gateway</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Connect local Indian landlines, virtual mobile DIDs, or Bring Your Own Telephony (Exotel, Twilio, Tata Smartflo).
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          style={{
            background: 'linear-gradient(180deg, #24307a, var(--brand))',
            color: '#ffffff',
            border: 'none',
            padding: '10px 18px',
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 8px 18px -4px rgba(27, 38, 97, 0.35)'
          }}
        >
          <Plus size={16} />
          <span>Provision Phone Number</span>
        </button>
      </div>

      {/* Telephony Integrations Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 16
      }}>
        {[
          { name: 'Exotel Cloud Telephony', status: 'Connected (Live)', numbers: '1 Active DID', logo: 'EX' },
          { name: 'Twilio Voice SIP Trunk', status: 'Connected (Live)', numbers: '1 Active DID', logo: 'TW' },
          { name: 'Tata Tele Smartflo', status: 'Connected (Live)', numbers: '1 Active DID', logo: 'TT' }
        ].map((prov, i) => (
          <div
            key={i}
            style={{
              background: '#ffffff',
              border: '1px solid var(--brand-line)',
              borderRadius: 12,
              padding: 18,
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 13
              }}>
                {prov.logo}
              </div>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>{prov.name}</h4>
                <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>● {prov.status}</span>
              </div>
            </div>
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>{prov.numbers}</span>
          </div>
        ))}
      </div>

      {/* Numbers Table */}
      <div style={{
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        borderRadius: 14,
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--line)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>Configured Phone Numbers</h3>
        </div>

        <div className="table-scroll">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, minWidth: 680 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--line)', textAlign: 'left', color: 'var(--muted)' }}>
              <th style={{ padding: '12px 24px' }}>Phone Number</th>
              <th style={{ padding: '12px 24px' }}>Provider Gateway</th>
              <th style={{ padding: '12px 24px' }}>Assigned Voice Agent</th>
              <th style={{ padding: '12px 24px' }}>Call Type</th>
              <th style={{ padding: '12px 24px' }}>Status</th>
              <th style={{ padding: '12px 24px' }}>Monthly Cost</th>
            </tr>
          </thead>
          <tbody>
            {numbers.map((num) => (
              <tr key={num.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '14px 24px', fontWeight: 700, color: 'var(--ink)' }}>
                  {num.phoneNumber}
                </td>
                <td style={{ padding: '14px 24px', color: 'var(--text)' }}>
                  {num.provider}
                </td>
                <td style={{ padding: '14px 24px', color: 'var(--brand-blue)', fontWeight: 600 }}>
                  {num.agentName}
                </td>
                <td style={{ padding: '14px 24px', color: 'var(--muted)' }}>
                  {num.type}
                </td>
                <td style={{ padding: '14px 24px' }}>
                  <span style={{
                    background: 'var(--success-bg)',
                    color: 'var(--success)',
                    padding: '3px 8px',
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700
                  }}>
                    ● Live
                  </span>
                </td>
                <td style={{ padding: '14px 24px', fontWeight: 600, color: 'var(--ink)' }}>
                  ₹{num.monthlyRent}/mo
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 28,
            width: 480,
            maxWidth: '90%',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: 18
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Provision Indian Phone DID</h3>
            
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Virtual Phone Number
              </label>
              <input
                type="text"
                value={newDid}
                onChange={(e) => setNewDid(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 14 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Telephony Provider
              </label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value as any)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 14, background: '#ffffff' }}
              >
                <option value="Exotel">Exotel (Recommended for India)</option>
                <option value="Twilio">Twilio Voice</option>
                <option value="Tata Smartflo">Tata Tele Smartflo</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                Route Inbound Calls To Agent
              </label>
              <select
                value={assignedAgentId}
                onChange={(e) => setAssignedAgentId(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--brand-line)', borderRadius: 8, fontSize: 14, background: '#ffffff' }}
              >
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: '1px solid var(--brand-line)', padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddNumber}
                style={{
                  background: 'linear-gradient(180deg, #24307a, var(--brand))',
                  color: '#ffffff',
                  border: 'none',
                  padding: '9px 18px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Attach Number & Connect Voice Pipeline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

