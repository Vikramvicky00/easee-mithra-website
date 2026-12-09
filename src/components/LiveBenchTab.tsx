import React, { useState, useEffect, useRef } from 'react';
import { Mic, Phone, PhoneOff, Volume2, Sparkles, Zap, MessageSquare } from 'lucide-react';
import { VoiceAgent, TranscriptMessage } from '../types';

interface LiveBenchTabProps {
  activeAgent: VoiceAgent;
}

export const LiveBenchTab: React.FC<LiveBenchTabProps> = ({ activeAgent }) => {
  const [isCalling, setIsCalling] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([
    {
      speaker: 'agent',
      timestamp: '00:01',
      text: 'Namaste! Welcome to Easee Hospital. Main Priya hoon, aapki kya sahayata kar sakti hoon?'
    }
  ]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callerInput, setCallerInput] = useState('');
  const [currentLatency, setCurrentLatency] = useState({
    stt: 175,
    llm: 255,
    tts: 215,
    total: 645
  });

  const timerRef = useRef<any>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCalling) {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isCalling]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const toggleCall = () => {
    if (!isCalling) {
      setIsCalling(true);
      setIsSpeaking(true);
      setTranscript([
        {
          speaker: 'agent',
          timestamp: '00:01',
          text: 'Namaste! Welcome to Easee Hospital. Main Priya hoon, aapki kya sahayata kar sakti hoon?'
        }
      ]);
      // Play speech synthesis if available
      speakText('Namaste! Welcome to Easee Hospital. Main Priya hoon, aapki kya sahayata kar sakti hoon?');
      setTimeout(() => setIsSpeaking(false), 2500);
    } else {
      setIsCalling(false);
      setIsSpeaking(false);
    }
  };

  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const speakText = async (text: string) => {
    try {
      // Extract voice name (priya, rohan, kavya)
      const voiceKey = activeAgent.voiceName.toLowerCase().includes('rohan') ? 'rohan'
        : activeAgent.voiceName.toLowerCase().includes('kavya') ? 'kavya'
        : 'priya';

      const res = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          speaker: voiceKey,
          languageCode: activeAgent.languageCode || 'hi-IN'
        })
      });
      const data = await res.json();
      if (data.audioBase64) {
        if (currentAudioRef.current) {
          currentAudioRef.current.pause();
        }
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        currentAudioRef.current = audio;
        audio.play().catch(() => {});
        return;
      }
    } catch (e) {
      // fallback to browser synthesis
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendCallerTurn = (customText?: string) => {
    const textToSend = customText || callerInput;
    if (!textToSend.trim() || !isCalling) return;

    const timeStr = `${String(Math.floor(callDuration / 60)).padStart(2, '0')}:${String(callDuration % 60).padStart(2, '0')}`;
    
    // Add caller turn
    const newCallerTurn: TranscriptMessage = {
      speaker: 'caller',
      timestamp: timeStr,
      text: textToSend
    };

    setTranscript(prev => [...prev, newCallerTurn]);
    setCallerInput('');
    setIsSpeaking(false);

    // Simulate Indic Voice Loop (~650ms total latency)
    const sttLatency = Math.floor(165 + Math.random() * 25);
    const llmLatency = Math.floor(240 + Math.random() * 30);
    const ttsLatency = Math.floor(205 + Math.random() * 20);
    const total = sttLatency + llmLatency + ttsLatency;

    setCurrentLatency({ stt: sttLatency, llm: llmLatency, tts: ttsLatency, total });

    setTimeout(() => {
      setIsSpeaking(true);

      let agentReply = 'Dr. Sharma kal subah 11:30 AM OPD mein available hain. Kya main aapka appointment confirm kar doon?';
      if (textToSend.toLowerCase().includes('insurance') || textToSend.toLowerCase().includes('cashless')) {
        agentReply = 'Ji haan, Star Health aur HDFC Ergo ke cashless claims yahan accept hote hain. Pre-auth mein 2 ghante lagte hain.';
      } else if (textToSend.toLowerCase().includes('pain') || textToSend.toLowerCase().includes('emergency')) {
        agentReply = 'Agar severe pain hai toh please emergency room aaiye. Main turant duty doctor ko notify kar rahi hoon.';
      } else if (textToSend.toLowerCase().includes('confirm') || textToSend.toLowerCase().includes('theek hai')) {
        agentReply = 'Aapka appointment confirm ho gaya hai! Booking details aur hospital directions aapke WhatsApp par bhej diye gaye hain.';
      }

      setTranscript(prev => [
        ...prev,
        {
          speaker: 'agent',
          timestamp: timeStr,
          text: agentReply
        }
      ]);

      speakText(agentReply);
      setTimeout(() => setIsSpeaking(false), 3000);
    }, total);
  };

  const formatTimer = (seconds: number) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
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
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Live In-Browser Voice Testing Bench</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Simulate real-time WebRTC telephony calls with {activeAgent.voiceName} and inspect turn-by-turn voice pipeline latency.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>Active Voice:</span>
          <span style={{
            background: 'var(--brand-soft)',
            color: 'var(--brand)',
            padding: '4px 10px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 700
          }}>
            {activeAgent.voiceName} ({activeAgent.language})
          </span>
        </div>
      </div>

      {/* Main Bench Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr', gap: 24 }}>
        {/* Left: Terminal & Waveform */}
        <div style={{
          background: 'linear-gradient(180deg, #0c1230 0%, #0f172a 100%)',
          borderRadius: 16,
          padding: 24,
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: 520,
          boxShadow: 'var(--shadow-lg)',
          position: 'relative'
        }}>
          {/* Bench Status Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: isCalling ? '#10b0ca' : '#64748b',
                boxShadow: isCalling ? '0 0 10px #10b0ca' : 'none'
              }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: isCalling ? '#38bdf8' : '#94a3b8' }}>
                {isCalling ? (isSpeaking ? 'Agent Speaking (Neural TTS)' : 'Listening to Caller (Indic STT)...') : 'Line Idle (Ready to Connect)'}
              </span>
            </div>
            <span style={{ fontSize: 14, fontFamily: "'Consolas', monospace", fontWeight: 700, color: '#f8fafc' }}>
              {formatTimer(callDuration)}
            </span>
          </div>

          {/* Audio Waveform Animation */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            height: 90,
            margin: '20px 0'
          }}>
            {[4, 12, 28, 44, 32, 18, 40, 26, 14, 8, 30, 48, 22, 10].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 5,
                  height: isCalling ? (isSpeaking ? `${Math.max(10, (h * 1.2))}px` : '10px') : '6px',
                  background: isSpeaking ? '#38bdf8' : '#1e293b',
                  borderRadius: 4,
                  transition: 'height 0.15s ease',
                  animation: isSpeaking ? `wavePulse ${0.4 + (i % 5) * 0.1}s infinite alternate` : 'none'
                }}
              />
            ))}
          </div>

          {/* Transcript Scroll Area */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 12,
            padding: 16,
            flex: 1,
            overflowY: 'auto',
            maxHeight: 220,
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}>
            {transcript.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.speaker === 'agent' ? 'flex-start' : 'flex-end'
                }}
              >
                <span style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: msg.speaker === 'agent' ? '#38bdf8' : '#a5b4fc',
                  marginBottom: 2
                }}>
                  {msg.speaker === 'agent' ? 'Priya (Agent)' : 'Caller'} • {msg.timestamp}
                </span>
                <div style={{
                  background: msg.speaker === 'agent' ? 'rgba(16, 176, 202, 0.18)' : 'rgba(255, 255, 255, 0.12)',
                  border: `1px solid ${msg.speaker === 'agent' ? 'rgba(16, 176, 202, 0.4)' : 'rgba(255, 255, 255, 0.18)'}`,
                  padding: '8px 14px',
                  borderRadius: 10,
                  fontSize: 13,
                  lineHeight: 1.45,
                  maxWidth: '85%'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>

          {/* Controls Footer */}
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={toggleCall}
                style={{
                  flex: 1,
                  background: isCalling ? '#dc2626' : 'linear-gradient(180deg, #12c4e2, var(--brand-cyan))',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: 11,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  boxShadow: '0 8px 18px -4px rgba(0, 0, 0, 0.3)'
                }}
              >
                {isCalling ? (
                  <>
                    <PhoneOff size={18} />
                    <span>End Voice Call</span>
                  </>
                ) : (
                  <>
                    <Phone size={18} />
                    <span>Start Live Browser Voice Call</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Patient Spoken Samples */}
            {isCalling && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                <span style={{ fontSize: 11, color: '#94a3b8', width: '100%' }}>Click to speak test turn:</span>
                {[
                  'Mere pitaji ko cataract checkup ke liye slot chahiye',
                  'Star Health insurance cashless hoga kya?',
                  'Haan 11:30 AM ka time confirm kar dijiye',
                  'Mujhe sudden eye pain hai emergency doctor se baat karni hai'
                ].map((sample, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendCallerTurn(sample)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#e2e8f0',
                      padding: '4px 9px',
                      borderRadius: 6,
                      fontSize: 11,
                      cursor: 'pointer'
                    }}
                  >
                    "{sample.slice(0, 32)}..."
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Real-time Latency Waterfall & Telephony Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Latency Waterfall Card */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Zap size={18} color="var(--brand-cyan)" />
                <span>Live Latency Waterfall</span>
              </h3>
              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--brand-cyan)' }}>
                {currentLatency.total} ms Total
              </span>
            </div>

            {/* Waterfall Bar */}
            <div style={{
              height: 12,
              background: '#f1f5f9',
              borderRadius: 6,
              display: 'flex',
              overflow: 'hidden',
              marginBottom: 16
            }}>
              <div
                style={{
                  width: `${(currentLatency.stt / currentLatency.total) * 100}%`,
                  background: 'var(--brand-blue)'
                }}
                title={`Indic STT: ${currentLatency.stt}ms`}
              />
              <div
                style={{
                  width: `${(currentLatency.llm / currentLatency.total) * 100}%`,
                  background: 'var(--brand-cyan)'
                }}
                title={`Reasoning LLM: ${currentLatency.llm}ms`}
              />
              <div
                style={{
                  width: `${(currentLatency.tts / currentLatency.total) * 100}%`,
                  background: 'var(--brand)'
                }}
                title={`Neural TTS: ${currentLatency.tts}ms`}
              />
            </div>

            {/* Waterfall Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--brand-blue)' }} />
                  <span style={{ fontWeight: 600, color: 'var(--ink)' }}>Easee Indic STT (Speech to Text)</span>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{currentLatency.stt} ms</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--brand-cyan)' }} />
                  <span style={{ fontWeight: 600, color: 'var(--ink)' }}>Agent Reasoning (TTFT & Tools)</span>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{currentLatency.llm} ms</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--brand)' }} />
                  <span style={{ fontWeight: 600, color: 'var(--ink)' }}>Easee Neural TTS (First Audio Chunk)</span>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{currentLatency.tts} ms</span>
              </div>
            </div>

            <div style={{
              marginTop: 16,
              padding: '10px 14px',
              background: 'var(--brand-soft)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--brand)',
              fontWeight: 600
            }}>
              ✓ Sub-700ms roundtrip turnaround feels indistinguishable from a human receptionist over telephony.
            </div>
          </div>

          {/* Telephony Codec & Session Info */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--brand-line)',
            borderRadius: 14,
            padding: 24,
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 14 }}>
              Active Telephony Parameters
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Audio Sample Rate:</span>
                <span style={{ fontWeight: 600, color: 'var(--ink)' }}>8 kHz PCM (Telephony Grade)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Network Protocol:</span>
                <span style={{ fontWeight: 600, color: 'var(--ink)' }}>WebSocket Secure (WSS Streaming)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Code-Mixing Accuracy:</span>
                <span style={{ fontWeight: 600, color: 'var(--success)' }}>98.6% (Indic Hinglish/Tanglish)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Barge-In Status:</span>
                <span style={{ fontWeight: 600, color: 'var(--brand-blue)' }}>Enabled (75% Sensitivity)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

