import React, { useState } from 'react';
import { X, CalendarCheck, Phone, User, Bot, Calendar, Clock, CheckCircle2, MessageSquare } from 'lucide-react';
import { EaseeLiveLogo } from './EaseeLiveLogo';
import { DemoLead } from '../types';

interface BookDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLeadCreated?: (lead: DemoLead) => void;
}

const VOICE_AGENT_REQUIREMENTS = [
  '24/7 Front Desk & Appointment Booking',
  'Dental / Clinic EMR Appointment Sync',
  'Inbound Customer Support & Inquiries',
  'Lead Qualification & Outbound Follow-ups',
  'Real Estate Site Visit & Lead Capture',
  'E-Commerce Order Tracking & Returns',
  'Multilingual Indian Voice Agent (CRM/ERP)',
  'Other'
];

const TIME_SLOTS = [
  '10:00 AM - 10:30 AM',
  '11:00 AM - 11:30 AM',
  '12:00 PM - 12:30 PM',
  '02:00 PM - 02:30 PM',
  '03:30 PM - 04:00 PM',
  '05:00 PM - 05:30 PM',
  '06:30 PM - 07:00 PM'
];

function getTomorrowDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export const BookDemoModal: React.FC<BookDemoModalProps> = ({
  isOpen,
  onClose,
  onLeadCreated
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [requirementOption, setRequirementOption] = useState(VOICE_AGENT_REQUIREMENTS[0]);
  const [customRequirement, setCustomRequirement] = useState('');
  const [demoDate, setDemoDate] = useState(getTomorrowDateStr());
  const [demoTimeSlot, setDemoTimeSlot] = useState(TIME_SLOTS[1]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedLead, setSubmittedLead] = useState<DemoLead | null>(null);

  if (!isOpen) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const resetAndClose = () => {
    setSubmittedLead(null);
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }

    const finalRequirement = requirementOption === 'Other'
      ? customRequirement.trim()
      : requirementOption;

    if (!finalRequirement) {
      setError('Please write your voice agent requirement.');
      return;
    }

    if (!demoDate || !demoTimeSlot) {
      setError('Please select your demo date and time slot.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          requirement: finalRequirement,
          demoDate,
          demoTimeSlot,
          notes: finalRequirement,
          source: 'website_demo'
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not submit your demo request.');
      }

      setSubmittedLead(data.lead);
      if (onLeadCreated && data.lead) {
        onLeadCreated(data.lead);
      }
      setFullName('');
      setPhone('');
      setRequirementOption(VOICE_AGENT_REQUIREMENTS[0]);
      setCustomRequirement('');
    } catch (err: any) {
      setError(err.message || 'Unable to reach server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px 10px 36px',
    borderRadius: 10,
    border: '1px solid var(--brand-line)',
    fontSize: 13.5,
    color: 'var(--ink)',
    outline: 'none',
    boxSizing: 'border-box',
    background: '#ffffff'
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
        padding: 20
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: 22,
          boxShadow: '0 24px 60px -12px rgba(12, 18, 48, 0.35), 0 0 0 1px rgba(27, 38, 97, 0.08)',
          maxWidth: 480,
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          position: 'relative'
        }}
      >
        {/* Top Bar */}
        <div style={{
          padding: '20px 26px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--line)',
          position: 'sticky',
          top: 0,
          background: '#ffffff',
          zIndex: 2
        }}>
          <EaseeLiveLogo size="sm" showSubtitle={true} />
          <button
            onClick={resetAndClose}
            aria-label="Close book demo dialog"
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
              cursor: 'pointer'
            }}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ padding: '22px 26px 26px' }}>
          {submittedLead ? (
            <div style={{ textAlign: 'center', padding: '10px 6px' }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'var(--success-bg)',
                border: '1px solid var(--success-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px'
              }}>
                <CheckCircle2 size={28} color="var(--success)" />
              </div>
              <h3 style={{ fontSize: 21, fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>
                Demo Booked Successfully!
              </h3>
              <p style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.55, marginBottom: 18 }}>
                Thank you, <strong>{submittedLead.fullName}</strong>. Our team will reach out to you on <strong>{submittedLead.phone}</strong>.
              </p>

              <div style={{
                background: 'var(--bg-soft)',
                border: '1px solid var(--brand-line)',
                borderRadius: 12,
                padding: 14,
                textAlign: 'left',
                fontSize: 12.5,
                color: 'var(--ink)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                marginBottom: 20
              }}>
                <div><span style={{ color: 'var(--muted)' }}>Requirement:</span> <strong>{submittedLead.requirement}</strong></div>
                <div><span style={{ color: 'var(--muted)' }}>Demo Date:</span> <strong>{submittedLead.demoDate}</strong></div>
                <div><span style={{ color: 'var(--muted)' }}>Time Slot:</span> <strong>{submittedLead.demoTimeSlot}</strong></div>
              </div>

              <button
                onClick={resetAndClose}
                style={{
                  background: 'var(--brand)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 24px',
                  borderRadius: 10,
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 18 }}>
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
                  marginBottom: 8
                }}>
                  <CalendarCheck size={13} color="var(--brand-cyan)" />
                  <span>Book a 15-Minute Live Demo</span>
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
                  Schedule Your AI Voice Agent Demo
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
                  Share your details and preferred slot. We will tailor the live walkthrough to your requirement.
                </p>
              </div>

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

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Name */}
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                    Name *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                    Phone Number *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Requirement of Voice Agent Dropdown */}
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                    Voice Agent Requirement *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Bot size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                    <select
                      value={requirementOption}
                      onChange={(e) => setRequirementOption(e.target.value)}
                      style={inputStyle}
                    >
                      {VOICE_AGENT_REQUIREMENTS.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Custom requirement box when "Other" is selected */}
                {requirementOption === 'Other' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                      Write Your Requirement *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <MessageSquare size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: 12 }} />
                      <textarea
                        rows={3}
                        required
                        value={customRequirement}
                        onChange={(e) => setCustomRequirement(e.target.value)}
                        placeholder="Describe your custom AI voice agent workflow, language, or software integration..."
                        style={{
                          width: '100%',
                          padding: '10px 12px 10px 36px',
                          borderRadius: 10,
                          border: '1px solid var(--brand-line)',
                          fontSize: 13.5,
                          color: 'var(--ink)',
                          outline: 'none',
                          boxSizing: 'border-box',
                          resize: 'vertical'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Demo Date & Time Slot */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                      Demo Date *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Calendar size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="date"
                        required
                        min={todayStr}
                        value={demoDate}
                        onChange={(e) => setDemoDate(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                      Time Slot *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Clock size={15} color="var(--muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                      <select
                        required
                        value={demoTimeSlot}
                        onChange={(e) => setDemoTimeSlot(e.target.value)}
                        style={inputStyle}
                      >
                        {TIME_SLOTS.map(slot => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    width: '100%',
                    background: 'linear-gradient(180deg, #12c4e2, #10b0ca)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px',
                    borderRadius: 10,
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: isSubmitting ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 14px rgba(16, 176, 202, 0.35)',
                    marginTop: 4
                  }}
                >
                  <CalendarCheck size={16} />
                  <span>{isSubmitting ? 'Booking Demo...' : 'Confirm Demo Booking'}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
