import React, { useState, useEffect } from 'react';
import { Users, Key, Copy, Check, RefreshCw, Trash2, Search, Plus } from 'lucide-react';
import { DemoLead } from '../types';

interface LeadsTabProps {
  tenantName: string;
  tenantApiKey: string;
  leads: DemoLead[];
  onLeadsChange: (leads: DemoLead[]) => void;
  onOpenBookDemo: () => void;
  onUnauthorized?: () => void;
}

export const LeadsTab: React.FC<LeadsTabProps> = ({
  tenantName,
  tenantApiKey,
  leads,
  onLeadsChange,
  onOpenBookDemo,
  onUnauthorized
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [apiError, setApiError] = useState('');

  const fetchLeads = async () => {
    if (!tenantApiKey) return;
    setIsLoading(true);
    setApiError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await fetch(`/api/leads?${params.toString()}`, {
        headers: { 'X-API-Key': tenantApiKey }
      });
      if (res.status === 401 && onUnauthorized) {
        // the saved password no longer works (e.g. it was changed): back to the sign-in screen
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch leads');
      }
      onLeadsChange(data.leads || []);
    } catch (err: any) {
      setApiError(err.message || 'Unable to load leads');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [tenantApiKey, statusFilter]);

  const handleStatusChange = async (leadId: string, newStatus: DemoLead['status']) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': tenantApiKey
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        onLeadsChange(leads.map(l => (l.id === leadId ? data.lead : l)));
      }
    } catch {
      // ignore transient error
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'DELETE',
        headers: { 'X-API-Key': tenantApiKey }
      });
      if (res.ok) {
        onLeadsChange(leads.filter(l => l.id !== leadId));
      }
    } catch {
      // ignore transient error
    }
  };

  const curlSnippet = `curl -X GET http://localhost:5173/v1/leads \\
  -H "X-API-Key: ${tenantApiKey}"`;

  const filteredLeads = leads.filter(l => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.fullName.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      (l.requirement || '').toLowerCase().includes(q) ||
      (l.businessName || '').toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Header */}
      <div style={{
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        borderRadius: 14,
        padding: '18px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 14,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={19} color="var(--brand-cyan)" />
            <span>Demo Candidates &amp; Leads ({tenantName})</span>
          </h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>
            All candidates who book a demo appear here automatically via <code>/api/leads</code> &amp; <code>/v1/leads</code>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={fetchLeads}
            style={{
              background: '#ffffff',
              border: '1px solid var(--brand-line)',
              color: 'var(--brand)',
              padding: '9px 14px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
          <button
            onClick={onOpenBookDemo}
            style={{
              background: 'linear-gradient(180deg, #12c4e2, #10b0ca)',
              color: '#ffffff',
              border: 'none',
              padding: '9px 16px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <Plus size={15} />
            <span>Book Demo Lead</span>
          </button>
        </div>
      </div>

      {/* Key Auth & Endpoint Reference */}
      <div style={{
        background: '#0c1230',
        borderRadius: 16,
        padding: 20,
        color: '#ffffff',
        display: 'grid',
        gridTemplateColumns: '1fr 1.1fr',
        gap: 20,
        alignItems: 'center'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#38bdf8', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
            <Key size={14} />
            <span>AUTHENTICATED LEADS ENDPOINT</span>
          </div>
          <p style={{ fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.5, margin: '0 0 12px' }}>
            Send <code>X-API-Key</code> or <code>Authorization: Bearer</code> header to read or update leads via REST API.
          </p>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 10,
            padding: '8px 12px'
          }}>
            <code style={{ color: '#38bdf8', fontSize: 13 }}>{tenantApiKey}</code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(tenantApiKey);
                setCopiedKey(true);
                setTimeout(() => setCopiedKey(false), 1800);
              }}
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: 'none',
                color: '#ffffff',
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: 11.5,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 5
              }}
            >
              {copiedKey ? <Check size={12} color="#4ade80" /> : <Copy size={12} />}
              <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
            </button>
          </div>
        </div>

        <div style={{
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 12,
          padding: 14,
          fontFamily: 'monospace',
          fontSize: 11.5
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>GET /v1/leads • POST /api/leads</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(curlSnippet);
                setCopiedCurl(true);
                setTimeout(() => setCopiedCurl(false), 1800);
              }}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#ffffff',
                padding: '3px 9px',
                borderRadius: 6,
                fontSize: 11,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              {copiedCurl ? <Check size={12} color="#4ade80" /> : <Copy size={12} />}
              <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
            </button>
          </div>
          <pre style={{ margin: 0, overflowX: 'auto', color: '#e2e8f0', lineHeight: 1.45 }}>{curlSnippet}</pre>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `All (${leads.length})` },
            { id: 'new', label: 'New' },
            { id: 'contacted', label: 'Contacted' },
            { id: 'demo_scheduled', label: 'Demo Scheduled' },
            { id: 'converted', label: 'Converted' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              style={{
                padding: '7px 14px',
                borderRadius: 99,
                border: '1px solid var(--brand-line)',
                background: statusFilter === f.id ? 'var(--brand)' : '#ffffff',
                color: statusFilter === f.id ? '#ffffff' : 'var(--ink)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 260 }}>
          <Search size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, requirement..."
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              borderRadius: 10,
              border: '1px solid var(--brand-line)',
              fontSize: 13,
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {apiError && (
        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#dc2626',
          padding: '10px 14px',
          borderRadius: 10,
          fontSize: 13
        }}>
          {apiError}
        </div>
      )}

      {/* Leads Table */}
      <div style={{
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: 'var(--shadow-sm)'
      }}>
        {isLoading ? (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--muted)' }}>Loading leads...</div>
        ) : filteredLeads.length === 0 ? (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--muted)' }}>
            No leads found yet. Anyone who submits "Book a demo" will appear here.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg-soft)', borderBottom: '1px solid var(--line)', color: 'var(--muted)', fontSize: 11.5, textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 16px' }}>Candidate Name</th>
                  <th style={{ padding: '12px 16px' }}>Phone Number</th>
                  <th style={{ padding: '12px 16px' }}>Voice Agent Requirement</th>
                  <th style={{ padding: '12px 16px' }}>Demo Date &amp; Time Slot</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map(lead => (
                  <tr key={lead.id} style={{ borderBottom: '1px solid var(--line)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{lead.fullName}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {new Date(lead.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--brand-blue)' }}>{lead.phone}</span>
                    </td>
                    <td style={{ padding: '14px 16px', maxWidth: 300 }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>
                        {lead.requirement || lead.notes || lead.businessType || '—'}
                      </div>
                      {lead.businessName && (
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{lead.businessName}</div>
                      )}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>
                        {lead.demoDate || '—'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--brand-cyan)', fontWeight: 600 }}>
                        {lead.demoTimeSlot || lead.preferredTime || '—'}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as DemoLead['status'])}
                        style={{
                          padding: '5px 8px',
                          borderRadius: 7,
                          border: '1px solid var(--brand-line)',
                          fontSize: 12,
                          fontWeight: 600,
                          color: 'var(--ink)',
                          background: '#ffffff'
                        }}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="demo_scheduled">Demo Scheduled</option>
                        <option value="converted">Converted</option>
                      </select>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <button
                        onClick={() => handleDeleteLead(lead.id)}
                        title="Delete lead"
                        style={{
                          background: '#fef2f2',
                          border: '1px solid #fecaca',
                          color: '#dc2626',
                          borderRadius: 7,
                          padding: '6px 8px',
                          cursor: 'pointer'
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
