import React, { useState } from 'react';
import { Play, Pause, FileText, Download, CheckCircle2, MessageSquare, ChevronRight, X, Clock, Zap } from 'lucide-react';
import { CallLog } from '../types';
import { INITIAL_CALL_LOGS } from '../data/mockData';

export const CallLogsTab: React.FC = () => {
  const [logs] = useState<CallLog[]>(INITIAL_CALL_LOGS);
  const [selectedCall, setSelectedCall] = useState<CallLog | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const getSentimentTag = (sentiment: CallLog['sentiment'], score: number) => {
    switch (sentiment) {
      case 'positive':
        return (
          <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
            Positive ({score})
          </span>
        );
      case 'urgent':
        return (
          <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
            Urgent ({score})
          </span>
        );
      default:
        return (
          <span style={{ background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
            Neutral ({score})
          </span>
        );
    }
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
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Call Intelligence, Stereo Recordings & Transcripts</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Every call is automatically diarized, sentiment-scored, and synced with Easee Connects WhatsApp dispatch.
          </p>
        </div>

        <button
          onClick={() => alert('Exporting 4,821 call logs with sentiment scores as CSV...')}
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
          <Download size={15} />
          <span>Export Analytics (CSV)</span>
        </button>
      </div>

      {/* Main Table */}
      <div style={{
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        borderRadius: 14,
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }}>
        <div className="table-scroll">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, minWidth: 720 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--line)', textAlign: 'left', color: 'var(--muted)' }}>
              <th style={{ padding: '12px 20px' }}>Call Time</th>
              <th style={{ padding: '12px 20px' }}>Caller Number</th>
              <th style={{ padding: '12px 20px' }}>Agent & Voice</th>
              <th style={{ padding: '12px 20px' }}>Duration</th>
              <th style={{ padding: '12px 20px' }}>Resolution Outcome</th>
              <th style={{ padding: '12px 20px' }}>Sentiment</th>
              <th style={{ padding: '12px 20px' }}>WhatsApp Sync</th>
              <th style={{ padding: '12px 20px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((call) => (
              <tr
                key={call.id}
                onClick={() => setSelectedCall(call)}
                style={{
                  borderBottom: '1px solid var(--line)',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#ffffff')}
              >
                <td style={{ padding: '14px 20px', fontWeight: 600, color: 'var(--ink)' }}>
                  {call.timestamp}
                </td>
                <td style={{ padding: '14px 20px', fontFamily: "'Consolas', monospace", color: 'var(--text)' }}>
                  {call.callerNumber}
                </td>
                <td style={{ padding: '14px 20px', color: 'var(--brand-blue)', fontWeight: 600 }}>
                  {call.agentName}
                </td>
                <td style={{ padding: '14px 20px', color: 'var(--muted)' }}>
                  {Math.floor(call.durationSeconds / 60)}m {call.durationSeconds % 60}s
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>
                    {call.disposition}
                  </span>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  {getSentimentTag(call.sentiment, call.sentimentScore)}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={14} /> Delivered
                  </span>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCall(call);
                    }}
                    style={{
                      background: 'var(--brand-soft)',
                      border: '1px solid var(--brand-line)',
                      color: 'var(--brand)',
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Transcript & Recording Drawer Modal */}
      {selectedCall && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          justifyContent: 'flex-end',
          zIndex: 1000
        }}>
          <div style={{
            background: '#ffffff',
            width: 580,
            maxWidth: '95%',
            height: '100%',
            boxShadow: 'var(--shadow-lg)',
            padding: 28,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 20
          }}>
            {/* Drawer Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--line)', paddingBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Call Session Intelligence</h3>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {selectedCall.callerNumber} • {selectedCall.timestamp}
                </span>
              </div>
              <button
                onClick={() => setSelectedCall(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Audio Recording Player Bar */}
            <div style={{
              background: 'var(--brand-soft)',
              border: '1px solid var(--brand-line)',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'var(--brand)',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
                </button>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>Stereo Call Recording</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>8kHz PCM Telephony Audio (1.8 MB)</div>
                </div>
              </div>
              <span style={{ fontSize: 12, fontFamily: "'Consolas', monospace", fontWeight: 700, color: 'var(--brand)' }}>
                {isPlaying ? '00:18 / 01:45' : '00:00 / 01:45'}
              </span>
            </div>

            {/* Turnaround Latency Breakdown */}
            <div style={{
              background: '#ffffff',
              border: '1px solid var(--brand-line)',
              borderRadius: 10,
              padding: 14,
              fontSize: 12.5,
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ color: 'var(--muted)' }}>Indic STT: </span>
                <strong style={{ color: 'var(--brand-blue)' }}>{selectedCall.latency.sttMs}ms</strong>
              </div>
              <div>
                <span style={{ color: 'var(--muted)' }}>LLM TTFT: </span>
                <strong style={{ color: 'var(--brand-cyan)' }}>{selectedCall.latency.llmMs}ms</strong>
              </div>
              <div>
                <span style={{ color: 'var(--muted)' }}>Neural TTS: </span>
                <strong style={{ color: 'var(--brand)' }}>{selectedCall.latency.ttsMs}ms</strong>
              </div>
              <div>
                <span style={{ color: 'var(--muted)' }}>Total: </span>
                <strong style={{ color: 'var(--success)' }}>{selectedCall.latency.totalMs}ms</strong>
              </div>
            </div>

            {/* Diarized Transcript Stream */}
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 12 }}>
                Stereo Speaker Transcript
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {selectedCall.transcript.map((msg, i) => (
                  <div
                    key={i}
                    style={{
                      background: msg.speaker === 'agent' ? '#f0fdf4' : '#f8fafc',
                      border: `1px solid ${msg.speaker === 'agent' ? '#bbf7d0' : '#e2e8f0'}`,
                      borderRadius: 10,
                      padding: 12
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: msg.speaker === 'agent' ? '#15803d' : 'var(--brand-blue)'
                      }}>
                        {msg.speaker === 'agent' ? selectedCall.agentName : 'Caller'}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: "'Consolas', monospace" }}>
                        {msg.timestamp}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.5, margin: 0 }}>
                      {msg.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Easee Connects WhatsApp Notification Log */}
            <div style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              borderRadius: 10,
              padding: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 12
            }}>
              <CheckCircle2 size={22} color="#059669" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#065f46' }}>
                  Easee Connects WhatsApp Dispatched
                </div>
                <div style={{ fontSize: 12, color: '#047857' }}>
                  Appointment confirmation card + clinic location link delivered to {selectedCall.callerNumber}.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

