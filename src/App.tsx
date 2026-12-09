import React, { useState, useEffect, useRef } from 'react';
import {
  PhoneCall,
  Clock,
  CalendarCheck,
  Database,
  Sliders,
  MessageSquare,
  CheckCircle2,
  Phone,
  PhoneOff,
  Zap,
  ExternalLink,
  Copy,
  Check,
  ArrowRight,
  Building2,
  Home,
  ShoppingBag,
  GraduationCap,
  Car,
  Landmark,
  Languages,
  Sparkles,
  BarChart3,
  Bot,
  GitFork,
  FileAudio,
  LayoutDashboard,
  Users,
  X,
  Menu,
  Headphones,
  Mic,
  ShieldCheck,
  Mail,
  MapPin
} from 'lucide-react';
import { EaseeLiveLogo } from './components/EaseeLiveLogo';
import { Header } from './components/Header';
import { OverviewTab } from './components/OverviewTab';
import { AgentStudioTab } from './components/AgentStudioTab';
import { LiveBenchTab } from './components/LiveBenchTab';
import { VisualFlowTab } from './components/VisualFlowTab';
import { TelephonyTab } from './components/TelephonyTab';
import { CallLogsTab } from './components/CallLogsTab';
import { WhatsAppSyncTab } from './components/WhatsAppSyncTab';
import { WhiteLabelTab } from './components/WhiteLabelTab';
import { LeadsTab } from './components/LeadsTab';
import { INITIAL_AGENTS, INITIAL_CALL_LOGS } from './data/mockData';
import { VoiceAgent, CallLog, DemoLead } from './types';
import { BookDemoModal } from './components/BookDemoModal';
import { LeadsPortalPage } from './components/LeadsPortalPage';

type IndustryMode = 'healthcare' | 'realestate' | 'retail' | 'education' | 'auto';

function isLeadsPath(): boolean {
  return window.location.pathname.replace(/\/+$/, '') === '/leads';
}

export function App() {
  const [view, setView] = useState<'website' | 'dashboard' | 'leads_portal'>(() =>
    isLeadsPath() ? 'leads_portal' : 'website'
  );
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'leads' | 'studio' | 'bench' | 'flow' | 'telephony' | 'logs' | 'whatsapp' | 'settings'>('overview');
  const [showBookDemoModal, setShowBookDemoModal] = useState(false);
  const [showVoiceCallModal, setShowVoiceCallModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');
  const [agents, setAgents] = useState<VoiceAgent[]>(INITIAL_AGENTS);
  const [activeAgent, setActiveAgent] = useState<VoiceAgent>(INITIAL_AGENTS[0]);
  const [callLogs, setCallLogs] = useState<CallLog[]>(INITIAL_CALL_LOGS);
  const [leads, setLeads] = useState<DemoLead[]>([]);
  const [activeTenant, setActiveTenant] = useState('Fortis Healthcare & Eye Clinics');
  const [tenantApiKey, setTenantApiKey] = useState('YOUR_ACCESS_KEY');
  const [walletBalance, setWalletBalance] = useState(4250);

  const [selectedIndustry, setSelectedIndustry] = useState<IndustryMode>('healthcare');
  const [selectedLang, setSelectedLang] = useState('Hinglish');
  const [isCalling, setIsCalling] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    const onPopState = () => {
      if (isLeadsPath()) {
        setView('leads_portal');
      } else if (window.location.hash === '#console' || window.location.hash === '#dashboard') {
        setView('dashboard');
      } else {
        setView('website');
      }
    };
    window.addEventListener('popstate', onPopState);

    if (isLeadsPath()) {
      setView('leads_portal');
    } else if (window.location.hash === '#console' || window.location.hash === '#dashboard') {
      setView('dashboard');
    }

    // Load persistent agents from SQLite backend
    fetch('/api/agents')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.length > 0) {
          setAgents(data);
          setActiveAgent(data[0]);
        }
      })
      .catch(() => {});

    // Load persistent call logs from SQLite backend
    fetch('/api/calls')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.length > 0) {
          setCallLogs(data);
        }
      })
      .catch(() => {});

    // Load tenant info & wallet credits
    fetch('/api/tenant')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) {
          setActiveTenant(data.name);
          if (data.api_key) setTenantApiKey(data.api_key);
          if (data.wallet_balance !== undefined) setWalletBalance(data.wallet_balance);
        }
      })
      .catch(() => {});

    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Industry-specific conversation scenarios
  const industryDemos = {
    healthcare: {
      name: 'Priya — Clinic Receptionist',
      role: 'Healthcare & OPD Triage',
      initialMsg: 'Namaste! Welcome to Fortis Eye Center. Main Priya hoon, doctor appointment ya inquiry ke liye main aapki kya sahayata kar sakti hoon?',
      sampleCaller: 'Dr. Arvind Sharma ke paas cataract checkup kal chahiye',
      sampleReply: 'Dr. Arvind Sharma kal subah 11:30 AM available hain. Kya main aapka appointment confirm kar doon?',
      confirmText: '11:30 AM confirm kar dijiye',
      confirmReply: 'Aapka appointment confirm ho gaya hai! Booking token OPD-42 aur clinic location aapke WhatsApp par bhej diya gaya hai.',
      endpoint: 'POST /v1/emr/appointments 200 OK (Easee EMR / Practo / Custom HMS)'
    },
    realestate: {
      name: 'Rohan — Property Counselor',
      role: 'Real Estate & Builders',
      initialMsg: 'Hello! Thank you for calling Prestige Green Acres. Main Rohan hoon. Are you interested in 2BHK or 3BHK luxury apartments?',
      sampleCaller: '3BHK apartment ka price aur site visit timing kya hai?',
      sampleReply: '3BHK apartments starting from 85 Lakhs. Kal afternoon 2:00 PM ya Sunday 11:00 AM ka site visit slot book karein?',
      confirmText: 'Sunday 11:00 AM visit book kar dijiye',
      confirmReply: 'Great! Sunday 11:00 AM site visit confirm ho gaya hai. Project brochure aur Google Maps pin aapke WhatsApp par bhej diya hai.',
      endpoint: 'POST /v1/crm/leads 200 OK (Salesforce / Zoho / LeadSquared)'
    },
    retail: {
      name: 'Kavya — Order Desk',
      role: 'E-Commerce & Retail',
      initialMsg: 'Namaste! Welcome to StyleKart Support. Main Kavya hoon. Order tracking ya return ke liye order ID batayein.',
      sampleCaller: 'Mera order #8921 kab deliver hoga?',
      sampleReply: 'Aapka order out for delivery hai aur aaj shaam 6:00 PM tak deliver ho jayega. Live delivery executive tracking chahiye?',
      confirmText: 'Haan delivery link WhatsApp par bhej dijiye',
      confirmReply: 'Done! Live courier tracking link aapke WhatsApp number par bhej diya gaya hai. Anything else I can assist with?',
      endpoint: 'POST /v1/erp/orders 200 OK (Shopify / SAP / WooCommerce)'
    },
    education: {
      name: 'Arjun — Admissions Officer',
      role: 'Schools & Coaching Institutes',
      initialMsg: 'Welcome to Allen Academy Admissions. Main Arjun hoon. Which course are you inquiring about for 2026 batches?',
      sampleCaller: 'Class 11 NEET coaching batch timings aur fee details kya hain?',
      sampleReply: 'Class 11 NEET morning batch 8:00 AM se start ho raha hai. Free demo class kal subah 9:30 AM attend karna chahenge?',
      confirmText: 'Haan demo class register kar dijiye',
      confirmReply: 'Registration complete! Demo class pass aur syllabus copy aapke WhatsApp par bhej di gayi hai.',
      endpoint: 'POST /v1/crm/admissions 200 OK (EdTech ERP / Custom CRM)'
    },
    auto: {
      name: 'Vikram — Service Desk',
      role: 'Automotive & Dealerships',
      initialMsg: 'Namaste! Welcome to Nexa Autoworks. Main Vikram hoon. Service booking ya test drive ke liye kaise help kar sakta hoon?',
      sampleCaller: 'Meri Grand Vitara ki 20,000 km paid service kal karwani hai',
      sampleReply: 'Kal subah 9:30 AM slot available hai, complimentary doorstep pickup ke saath. Kya main slot lock kar doon?',
      confirmText: 'Haan kal 9:30 AM pickup confirm kar do',
      confirmReply: 'Booking confirmed! Service advisor details aur inspection checklist aapke WhatsApp par bhej di gayi hai.',
      endpoint: 'POST /v1/dms/service-bookings 200 OK (Dealer DMS / Auto ERP)'
    }
  };

  const currentDemo = industryDemos[selectedIndustry];

  const [transcript, setTranscript] = useState([
    { speaker: 'agent', time: '00:01', text: currentDemo.initialMsg }
  ]);
  const [endpointEvent, setEndpointEvent] = useState<string | null>(null);

  useEffect(() => {
    setTranscript([
      { speaker: 'agent', time: '00:01', text: currentDemo.initialMsg }
    ]);
    setEndpointEvent(null);
  }, [selectedIndustry]);

  useEffect(() => {
    if (isCalling) {
      timerRef.current = setInterval(() => setCallDuration(p => p + 1), 1000);
    } else {
      clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isCalling]);

  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const speakText = async (text: string) => {
    try {
      const res = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          speaker: 'priya',
          languageCode: 'hi-IN'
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
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    }
  };

  const toggleCall = () => {
    if (!isCalling) {
      setIsCalling(true);
      setIsSpeaking(true);
      setTranscript([
        { speaker: 'agent', time: '00:01', text: currentDemo.initialMsg }
      ]);
      setEndpointEvent(null);
      speakText(currentDemo.initialMsg);
      setTimeout(() => setIsSpeaking(false), 2400);
    } else {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsCalling(false);
      setIsSpeaking(false);
    }
  };

  const handleSimulateTurn = (userInput: string) => {
    if (!isCalling) return;
    const timeStr = `00:${String(callDuration).padStart(2, '0')}`;
    setTranscript(prev => [...prev, { speaker: 'caller', time: timeStr, text: userInput }]);
    setIsSpeaking(false);

    setTimeout(() => {
      setIsSpeaking(true);
      let reply = '';
      if (userInput.includes('confirm') || userInput.includes('Sunday') || userInput.includes('Haan')) {
        setEndpointEvent(currentDemo.endpoint);
        reply = currentDemo.confirmReply;

        // Persist booking to backend SQLite database
        fetch('/api/integrations/booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customer_name: 'Caller (Interactive Web Test)',
            caller_phone: '+91 98402 11982',
            business_type: selectedIndustry,
            action: 'book_appointment',
            booking_date: new Date().toISOString().split('T')[0],
            slot_time: '11:30 AM',
            language: selectedLang,
            auto_whatsapp_dispatch: true
          })
        }).catch(() => {});
      } else {
        reply = currentDemo.sampleReply;
      }

      setTranscript(prev => [...prev, { speaker: 'agent', time: `00:${String(callDuration + 2).padStart(2, '0')}`, text: reply }]);
      speakText(reply);
      setTimeout(() => setIsSpeaking(false), 2800);
    }, 650);
  };

  const handleCopyCode = () => {
    const code = `POST https://api.easeemitra.com/v1/integrations/booking
Headers:
  Authorization: Bearer ec_live_sec_8932018471920
  Content-Type: application/json

Payload:
{
  "caller_phone": "+919840211982",
  "customer_name": "Ramesh Gupta",
  "business_type": "healthcare | realestate | retail | education | automotive",
  "action": "book_appointment | reserve_site_visit | order_inquiry | demo_class",
  "booking_date": "2026-12-12",
  "slot_time": "11:30:00",
  "language": "hi-IN | ta-IN | te-IN | kn-IN | mr-IN | bn-IN | en-IN",
  "auto_whatsapp_dispatch": true
}`;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) {
      setContactError('Please enter your name and phone number.');
      return;
    }
    setContactSubmitting(true);
    setContactError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: contactName.trim(),
          phone: contactPhone.trim(),
          email: contactEmail.trim(),
          requirement: contactMessage.trim() || 'Contact Us Inquiry — AI Voice Agent',
          notes: contactMessage.trim(),
          source: 'website_contact'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to send your message right now.');
      }
      if (data.lead) {
        setLeads(prev => [data.lead, ...prev]);
      }
      setContactSent(true);
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      setContactMessage('');
    } catch (err: any) {
      setContactError(err.message || 'Unable to reach server. Please call +91 96767 98811.');
    } finally {
      setContactSubmitting(false);
    }
  };

  if (view === 'leads_portal') {
    return (
      <LeadsPortalPage
        onBackToWebsite={() => {
          window.history.pushState({}, '', '/');
          setView('website');
        }}
      />
    );
  }

  if (view === 'dashboard') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-soft)', width: '100%' }}>
        <Header
          onNewAgent={async () => {
            const newAgent: VoiceAgent = {
              id: `agent-${Date.now()}`,
              name: 'New Custom Voice Agent',
              role: 'Inbound Inquiries & Scheduling',
              description: 'Intelligent conversational agent tuned with EaSee Mitra Indic Neural Engine.',
              language: 'Hindi + English Mixed (Hinglish)',
              languageCode: 'hi-IN',
              voiceName: 'Priya (Easee Neural v2)',
              voiceGender: 'female',
              voiceTone: 'Warm & Professional Receptionist',
              systemPrompt: 'You are a friendly digital voice assistant for our business...',
              temperature: 0.3,
              interruptionSensitivity: 0.75,
              silenceThresholdMs: 400,
              latencyMode: 'ultra_fast',
              neuralDeploymentId: `el_dep_${Date.now()}`,
              status: 'draft',
              assignedNumber: '+91 80 4719 ' + Math.floor(1000 + Math.random() * 9000),
              autoWhatsAppFollowup: true,
              tools: [],
              knowledgeBases: []
            };
            try {
              await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAgent)
              });
            } catch (e) {}
            setAgents(prev => [newAgent, ...prev]);
            setActiveAgent(newAgent);
            setDashboardTab('studio');
          }}
          activeTenant={activeTenant}
          setActiveTenant={setActiveTenant}
          walletBalance={walletBalance}
          onBackToWebsite={() => setView('website')}
        />

        {/* Dashboard Navigation Tabs */}
        <div style={{
          background: '#ffffff',
          borderBottom: '1px solid var(--brand-line)',
          position: 'sticky',
          top: 74,
          zIndex: 90
        }}>
          <div style={{
            maxWidth: 1440,
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            gap: 6,
            overflowX: 'auto'
          }}>
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'leads', label: 'Leads & Demos', icon: Users },
              { id: 'studio', label: 'Agent Studio', icon: Bot },
              { id: 'bench', label: 'Live Bench', icon: Zap },
              { id: 'flow', label: 'Visual Flow', icon: GitFork },
              { id: 'telephony', label: 'Telephony & Numbers', icon: PhoneCall },
              { id: 'logs', label: 'Call Logs & Audio', icon: FileAudio },
              { id: 'whatsapp', label: 'WhatsApp Sync', icon: MessageSquare },
              { id: 'settings', label: 'White-Label Settings', icon: Sliders }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setDashboardTab(tab.id as any)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '14px 18px',
                  border: 'none',
                  borderBottom: dashboardTab === tab.id ? '3px solid var(--brand-cyan)' : '3px solid transparent',
                  background: 'transparent',
                  color: dashboardTab === tab.id ? 'var(--brand)' : 'var(--muted)',
                  fontWeight: dashboardTab === tab.id ? 700 : 500,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all .15s'
                }}
              >
                <tab.icon size={16} color={dashboardTab === tab.id ? 'var(--brand-cyan)' : 'var(--muted)'} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Body */}
        <main className="dash-main">
          {dashboardTab === 'overview' && (
            <OverviewTab
              agents={agents}
              callLogs={callLogs}
              onSelectAgent={(agent) => {
                setActiveAgent(agent);
                setDashboardTab('studio');
              }}
              onGoToBench={() => setDashboardTab('bench')}
            />
          )}
          {dashboardTab === 'leads' && (
            <LeadsTab
              tenantName={activeTenant}
              tenantApiKey={tenantApiKey}
              leads={leads}
              onLeadsChange={setLeads}
              onOpenBookDemo={() => setShowBookDemoModal(true)}
            />
          )}
          {dashboardTab === 'studio' && (
            <AgentStudioTab
              agents={agents}
              activeAgent={activeAgent}
              onUpdateAgent={(updated) => {
                setAgents(prev => prev.map(a => a.id === updated.id ? updated : a));
                setActiveAgent(updated);
              }}
              onSaveDeployment={async (agent) => {
                try {
                  await fetch(`/api/agents/${agent.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(agent)
                  });
                  alert(`Voice agent "${agent.name}" configuration saved and deployed to EaSee Mitra Neural Engine.`);
                } catch (err) {
                  alert(`Voice agent "${agent.name}" configuration saved.`);
                }
              }}
            />
          )}
          {dashboardTab === 'bench' && <LiveBenchTab activeAgent={activeAgent} />}
          {dashboardTab === 'flow' && <VisualFlowTab />}
          {dashboardTab === 'telephony' && <TelephonyTab agents={agents} />}
          {dashboardTab === 'logs' && <CallLogsTab />}
          {dashboardTab === 'whatsapp' && <WhatsAppSyncTab />}
          {dashboardTab === 'settings' && <WhiteLabelTab />}
        </main>
        <BookDemoModal
          isOpen={showBookDemoModal}
          onClose={() => setShowBookDemoModal(false)}
          onLeadCreated={(lead) => setLeads(prev => [lead, ...prev])}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      {/* ================= HEADER ================= */}
      <header className="header">
        <div className="container header__inner">
          <a href="#" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }} aria-label="EaSee Mitra Home">
            <EaseeLiveLogo size="md" showSubtitle={true} />
          </a>

          <div className="header__menu">
            <nav className="nav" aria-label="Main">
              <a href="#features">Features</a>
              <a href="#languages">Languages</a>
              <a href="#industries">Industries</a>
              <a href="#integrations">CRM Sync</a>
              <a href="#faq">FAQ</a>
              <a href="#contact">Contact</a>
            </nav>

            <div className="header__cta">
              <button
                className="btn btn--primary"
                onClick={() => setShowBookDemoModal(true)}
              >
                Book a demo
              </button>
            </div>
          </div>

          <div className="header__mobile-actions">
            <button
              className="btn btn--primary header__mobile-demo"
              style={{ padding: '9px 14px', fontSize: 13 }}
              onClick={() => setShowBookDemoModal(true)}
            >
              Book Demo
            </button>
            <button
              type="button"
              className="header__toggle"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(o => !o)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav className={`header__drawer${mobileMenuOpen ? ' is-open' : ''}`} aria-label="Mobile Navigation">
          <a href="#features" onClick={() => setMobileMenuOpen(false)}>AI Voice Agent Features</a>
          <a href="#languages" onClick={() => setMobileMenuOpen(false)}>Indian Languages</a>
          <a href="#industries" onClick={() => setMobileMenuOpen(false)}>Industries &amp; Use Cases</a>
          <a href="#integrations" onClick={() => setMobileMenuOpen(false)}>CRM &amp; API Integrations</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact Us</a>
          <div className="header__drawer-cta">
            <button
              className="btn btn--primary"
              onClick={() => {
                setMobileMenuOpen(false);
                setShowBookDemoModal(true);
              }}
            >
              Book a Demo
            </button>
          </div>
        </nav>
      </header>

      <main style={{ flex: 1 }}>
        {/* ================= HERO (2-Column Responsive Split Layout) ================= */}
        <section className="hero-split-wrap">
          <div className="hero__bg" aria-hidden="true">
            <span className="orb orb--1"></span>
            <span className="orb orb--2"></span>
            <span className="hero__grid-lines"></span>
          </div>

          <div className="container">
            <div className="hero-grid">
              {/* Left Column: Value Prop for ANY Business */}
              <div className="hero-left min-w-0">
                <div className="eyebrow">
                  <span>EaSee Mitra • AI Voice Agent &amp; 24/7 AI Receptionist</span>
                </div>

                <h1>
                  Best AI Voice Agent &amp; AI Calling Agent for your business
                  <span className="grad"> — with instant CRM sync</span>
                </h1>

                <p>
                  Never miss another customer call. <strong>EaSee Mitra</strong> deploys a human-like calling voice that works 24/7 as your AI receptionist and inbound/outbound calling agent—speaking 12+ Indian languages fluently, booking appointments, qualifying leads, and syncing directly into ANY CRM, ERP, EMR, or WhatsApp workflow.
                </p>

                <div className="hero-actions">
                  <button
                    className="btn btn--primary btn--lg"
                    onClick={() => setShowBookDemoModal(true)}
                  >
                    <PhoneCall size={18} />
                    <span>Build My AI Voice Agent</span>
                  </button>
                  <button
                    className="btn btn--ghost btn--lg"
                    onClick={() => {
                      setShowVoiceCallModal(true);
                      if (!isCalling) toggleCall();
                    }}
                  >
                    <Zap size={18} color="var(--brand-cyan)" />
                    <span>{isCalling ? 'Open Live Call' : 'Hear Live Calling Voice'}</span>
                  </button>
                </div>

                {/* 4 Responsive Feature Badges */}
                <div className="hero-badges">
                  <div className="hero-badge">
                    <CheckCircle2 size={16} color="var(--brand-cyan)" style={{ flexShrink: 0 }} />
                    <span>24/7 AI Receptionist &amp; Calling Agent</span>
                  </div>

                  <div className="hero-badge">
                    <CheckCircle2 size={16} color="var(--brand-cyan)" style={{ flexShrink: 0 }} />
                    <span>12+ Indian Languages &amp; Hinglish</span>
                  </div>

                  <div className="hero-badge">
                    <CheckCircle2 size={16} color="var(--brand-cyan)" style={{ flexShrink: 0 }} />
                    <span>Syncs with ANY CRM / ERP / EMR</span>
                  </div>

                  <div className="hero-badge">
                    <CheckCircle2 size={16} color="var(--brand-cyan)" style={{ flexShrink: 0 }} />
                    <span>Sub-700ms Human Calling Voice</span>
                  </div>
                </div>
              </div>

              {/* Right Column: EaSee Mitra Feature Showcase Image */}
              <div className="min-w-0" style={{
                background: '#ffffff',
                borderRadius: 22,
                border: '1px solid var(--brand-line)',
                boxShadow: 'var(--shadow-lg)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <img
                  src="/easee-mitra-hero.jpg"
                  alt="EaSee Mitra 24/7 AI Voice Agent, AI Calling Agent & Healthcare CRM platform: All Indian Languages, Instant Bookings and Lead Capture, CRM / EMR / ERP Sync, Sub-700ms Latency, and WhatsApp Confirmation"
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    objectFit: 'cover'
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================= INDUSTRY TICKER ================= */}
        <div className="ticker" aria-label="Industries we serve">
          <div className="ticker__track">
            <span>🏥 Clinics &amp; hospitals</span>
            <span>👓 Eye care &amp; optical</span>
            <span>🛍️ Retail &amp; e-commerce</span>
            <span>🎓 Schools &amp; coaching</span>
            <span>🏠 Real estate</span>
            <span>✈️ Travel &amp; hotels</span>
            <span>🍽️ Restaurants</span>
            <span>💇 Salons &amp; spas</span>
            <span>🏋️ Gyms &amp; fitness</span>
            <span>🧾 Finance &amp; insurance</span>
            <span>🚗 Automotive &amp; dealers</span>
            <span>⚖️ Legal &amp; professional services</span>

            {/* Seamless loop repeat */}
            <span aria-hidden="true">🏥 Clinics &amp; hospitals</span>
            <span aria-hidden="true">👓 Eye care &amp; optical</span>
            <span aria-hidden="true">🛍️ Retail &amp; e-commerce</span>
            <span aria-hidden="true">🎓 Schools &amp; coaching</span>
            <span aria-hidden="true">🏠 Real estate</span>
            <span aria-hidden="true">✈️ Travel &amp; hotels</span>
            <span aria-hidden="true">🍽️ Restaurants</span>
            <span aria-hidden="true">💇 Salons &amp; spas</span>
            <span aria-hidden="true">🏋️ Gyms &amp; fitness</span>
            <span aria-hidden="true">🧾 Finance &amp; insurance</span>
            <span aria-hidden="true">🚗 Automotive &amp; dealers</span>
            <span aria-hidden="true">⚖️ Legal &amp; professional services</span>
          </div>
        </div>

        {/* ================= KEY PERFORMANCE NUMBERS ================= */}
        <section className="numbers-strip" aria-label="EaSee Mitra Performance Metrics">
          <div className="container">
            <div className="numbers-grid">
              <div>
                <b>~645ms</b>
                <span>Human-like calling voice latency with smart barge-in</span>
              </div>
              <div>
                <b>12+</b>
                <span>Indian languages &amp; natural Hinglish / Tanglish code-mixing</span>
              </div>
              <div>
                <b>24/7</b>
                <span>AI receptionist coverage with zero missed calls or hold queues</span>
              </div>
              <div>
                <b>&lt; 24 hrs</b>
                <span>Fast custom deployment synced to your CRM, ERP &amp; WhatsApp</span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= CORE VOICE AI & CRM FEATURES BENTO ================= */}
        <section className="section" id="features">
          <div className="container">
            <div className="section__head">
              <span className="eyebrow">All-In-One Conversational Voice AI</span>
              <h2>Why EaSee Mitra is built to be the best AI Voice Agent &amp; Calling Platform</h2>
              <p>
                Whether you need a 24/7 AI receptionist for inbound calls, an automated AI calling agent for outbound sales, or deep CRM voice integration, EaSee Mitra handles every conversation end-to-end.
              </p>
            </div>

            <div className="bento-grid">
              <article className="bento-tile col-7">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--brand-blue)', fontWeight: 700, fontSize: 13, marginBottom: 12 }}>
                  <Headphones size={18} />
                  <span>24/7 AI RECEPTIONIST &amp; FRONT DESK</span>
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>
                  Answers every inbound call on the first ring—day or night
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text)', lineHeight: 1.65, marginBottom: 16 }}>
                  Replace busy signals and long IVR menus with an intelligent AI receptionist that greets callers by name, answers pricing, location, and service questions, checks real-time calendar availability, books appointments, and warm-transfers urgent calls to your staff.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto' }}>
                  {['Zero Missed Calls', 'Live Slot Booking', 'Emergency Triage', 'Warm Human Transfer'].map(tag => (
                    <span key={tag} style={{ fontSize: 12, fontWeight: 600, background: 'var(--brand-soft)', color: 'var(--brand)', padding: '5px 11px', borderRadius: 999 }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>

              <article className="bento-tile col-5">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--brand-cyan)', fontWeight: 700, fontSize: 13, marginBottom: 12 }}>
                  <Mic size={18} />
                  <span>BEST CALLING VOICE ENGINE</span>
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>
                  Natural human-like calling voice with sub-700ms latency
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text)', lineHeight: 1.65, marginBottom: 16 }}>
                  Powered by streaming speech recognition and studio-grade Indian neural voices (*Priya*, *Rohan*, *Kavya*, *Arjun*, *Vikram*), EaSee Mitra handles interruptions naturally so callers feel like they are speaking with your best team member.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto' }}>
                  {['8kHz Telephony Audio', 'Interruption Handling', 'Indian Accents'].map(tag => (
                    <span key={tag} style={{ fontSize: 12, fontWeight: 600, background: 'var(--bg-soft)', border: '1px solid var(--line)', color: 'var(--ink)', padding: '5px 11px', borderRadius: 999 }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>

              <article className="bento-tile col-4">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--brand)', fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                  <PhoneCall size={18} />
                  <span>AI CALLING AGENT</span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>
                  Inbound &amp; Outbound AI Calling at Scale
                </h3>
                <p style={{ fontSize: 14.5, color: 'var(--text)', lineHeight: 1.6 }}>
                  Run automated outbound AI calling for new web leads within 10 seconds, confirm appointments, follow up on renewals, and collect customer feedback without growing headcount.
                </p>
              </article>

              <article className="bento-tile col-4">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--brand-blue)', fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                  <Database size={18} />
                  <span>CRM VOICE INTEGRATION</span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>
                  Two-Way Sync with Any CRM, ERP or EMR
                </h3>
                <p style={{ fontSize: 14.5, color: 'var(--text)', lineHeight: 1.6 }}>
                  Automatically create leads, update deal stages, check inventory or doctor slots, and log call summaries directly in Salesforce, Zoho CRM, HubSpot, LeadSquared, Shopify, SAP, or custom software.
                </p>
              </article>

              <article className="bento-tile col-4">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--success)', fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                  <MessageSquare size={18} />
                  <span>WHATSAPP &amp; CALL INTELLIGENCE</span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>
                  Instant WhatsApp Passes &amp; Transcripts
                </h3>
                <p style={{ fontSize: 14.5, color: 'var(--text)', lineHeight: 1.6 }}>
                  The moment a call ends, EaSee Mitra triggers automated WhatsApp confirmations, Google Maps pins, payment links, diarized recordings, and sentiment analytics via Easee Connects.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ================= ALL INDIAN LANGUAGES SECTION ================= */}
        <section className="section section--soft" id="languages" style={{ paddingBottom: 48 }}>
          <div className="container">
            <div className="section__head">
              <span className="eyebrow">Natural Multilingual Conversations</span>
              <h2>AI Calling Voice that speaks ALL Indian languages fluently</h2>
              <p>
                From colloquial Hinglish and Tanglish to pure regional dialects, <strong>EaSee Mitra</strong> understands local accents, Indian names, addresses, and natural code-mixing across every major Indian language.
              </p>
            </div>

            <div className="languages-grid">
              {[
                { name: 'Hindi (हिन्दी)', native: 'नमस्ते! मैं आपकी क्या सहायता कर सकता हूँ?', accent: 'North & Central India' },
                { name: 'English (Indian Accent)', native: 'Hello! How may I assist your business inquiry today?', accent: 'Pan-India Corporate' },
                { name: 'Hinglish (Code-Mixed)', native: 'Aapka appointment confirm ho gaya hai, details WhatsApp par bhej di hain.', accent: 'Urban Conversational' },
                { name: 'Tamil (தமிழ்)', native: 'வணக்கம்! உங்கள் முன்பதிவு வெற்றிகரமாக முடிந்தது.', accent: 'Tamil Nadu & Puducherry' },
                { name: 'Telugu (తెలుగు)', native: 'నమస్కారం! మీ అపాయింట్‌మెంట్ కన్ఫర్మ్ అయ్యింది.', accent: 'Andhra & Telangana' },
                { name: 'Kannada (ಕನ್ನಡ)', native: 'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಬುಕಿಂಗ್ ವಿವರಗಳನ್ನು ಕಳುಹಿಸಲಾಗಿದೆ.', accent: 'Karnataka' },
                { name: 'Marathi (मराठी)', native: 'नमस्कार! आपल्या सेवेसाठी आम्ही सदैव तत्पर आहोत.', accent: 'Maharashtra' },
                { name: 'Bengali (বাংলা)', native: 'নমস্কার! আপনার বুকিং নিশ্চিত করা হয়েছে।', accent: 'West Bengal & Tripura' },
                { name: 'Gujarati (ગુજરાતી)', native: 'નમસ્તે! તમારી એપોઇન્ટમેન્ટ કન્ફર્મ થઈ ગઈ છે.', accent: 'Gujarat' },
                { name: 'Malayalam (മലയാളം)', native: 'നമസ്കാരം! നിങ്ങളുടെ ബുക്കിംഗ് പൂർത്തിയായി.', accent: 'Kerala' },
                { name: 'Punjabi (ਪੰਜਾਬੀ)', native: 'ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ! ਤੁਹਾਡੀ ਬੁਕਿੰਗ ਹੋ ਗਈ ਹੈ।', accent: 'Punjab & Delhi' },
                { name: 'Odia (ଓଡ଼ିଆ)', native: 'ନମସ୍କାର! ଆପଣଙ୍କ ବୁକିଂ ନିଶ୍ଚିତ ହୋଇଛି।', accent: 'Odisha' }
              ].map((lang, i) => (
                <div
                  key={i}
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--brand-line)',
                    borderRadius: 14,
                    padding: 18,
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 8,
                    transition: 'all .2s'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--brand-cyan)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--brand-line)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, color: 'var(--brand)' }}>{lang.name}</h4>
                    <p style={{ fontSize: 13, color: 'var(--text)', fontStyle: 'italic', margin: '4px 0 8px', lineHeight: 1.4 }}>
                      "{lang.native}"
                    </p>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>Region: {lang.accent}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= ALL INDIAN LANGUAGES SCROLLING TICKER ================= */}
        <div className="ticker ticker--languages" aria-label="Languages supported by EaSee Mitra">
          <div className="ticker__track">
            {[
              { en: 'Hindi', native: 'हिन्दी', tag: '520M+ speakers' },
              { en: 'English', native: 'Indian Accent', tag: 'Pan-India Corporate' },
              { en: 'Hinglish', native: 'हिंदी + English', tag: 'Code-Mixed' },
              { en: 'Tamil', native: 'தமிழ்', tag: '75M+ speakers' },
              { en: 'Telugu', native: 'తెలుగు', tag: '82M+ speakers' },
              { en: 'Kannada', native: 'ಕನ್ನಡ', tag: '44M+ speakers' },
              { en: 'Marathi', native: 'मराठी', tag: '83M+ speakers' },
              { en: 'Bengali', native: 'বাংলা', tag: '97M+ speakers' },
              { en: 'Gujarati', native: 'ગુજરાતી', tag: '55M+ speakers' },
              { en: 'Malayalam', native: 'മലയാളം', tag: '35M+ speakers' },
              { en: 'Punjabi', native: 'ਪੰਜਾਬੀ', tag: '33M+ speakers' },
              { en: 'Odia', native: 'ଓଡ଼ିଆ', tag: '38M+ speakers' },
              { en: 'Tanglish', native: 'தமிழ் + English', tag: 'Bilingual' },
              { en: 'Assamese', native: 'অসমীয়া', tag: '15M+ speakers' }
            ].map((item, idx) => (
              <span key={`ticker-lang-${idx}`}>
                <span style={{ color: 'var(--brand-cyan)', fontWeight: 700 }}>🗣️ {item.en}</span>
                <strong style={{ color: 'var(--brand)', fontWeight: 700 }}>{item.native}</strong>
                <span style={{ fontSize: 11, color: 'var(--muted)', background: 'rgba(27,38,97,0.06)', padding: '2px 7px', borderRadius: 12 }}>{item.tag}</span>
              </span>
            ))}

            {/* Seamless loop repeat */}
            {[
              { en: 'Hindi', native: 'हिन्दी', tag: '520M+ speakers' },
              { en: 'English', native: 'Indian Accent', tag: 'Pan-India Corporate' },
              { en: 'Hinglish', native: 'हिंदी + English', tag: 'Code-Mixed' },
              { en: 'Tamil', native: 'தமிழ்', tag: '75M+ speakers' },
              { en: 'Telugu', native: 'తెలుగు', tag: '82M+ speakers' },
              { en: 'Kannada', native: 'ಕನ್ನಡ', tag: '44M+ speakers' },
              { en: 'Marathi', native: 'मराठी', tag: '83M+ speakers' },
              { en: 'Bengali', native: 'বাংলা', tag: '97M+ speakers' },
              { en: 'Gujarati', native: 'ગુજરાતી', tag: '55M+ speakers' },
              { en: 'Malayalam', native: 'മലയാളം', tag: '35M+ speakers' },
              { en: 'Punjabi', native: 'ਪੰਜਾਬੀ', tag: '33M+ speakers' },
              { en: 'Odia', native: 'ଓଡ଼ିଆ', tag: '38M+ speakers' },
              { en: 'Tanglish', native: 'தமிழ் + English', tag: 'Bilingual' },
              { en: 'Assamese', native: 'অসমীয়া', tag: '15M+ speakers' }
            ].map((item, idx) => (
              <span key={`ticker-lang-rep-${idx}`} aria-hidden="true">
                <span style={{ color: 'var(--brand-cyan)', fontWeight: 700 }}>🗣️ {item.en}</span>
                <strong style={{ color: 'var(--brand)', fontWeight: 700 }}>{item.native}</strong>
                <span style={{ fontSize: 11, color: 'var(--muted)', background: 'rgba(27,38,97,0.06)', padding: '2px 7px', borderRadius: 12 }}>{item.tag}</span>
              </span>
            ))}
          </div>
        </div>

        {/* ================= INDUSTRIES WE SERVE ================= */}
        <section className="section" id="industries">
          <div className="container">
            <div className="section__head">
              <span className="eyebrow">Built For Every Business</span>
              <h2>Custom AI Voice Agents &amp; AI Receptionists for every industry</h2>
              <p>We tailor the calling voice, domain vocabulary, qualification rules, and CRM integrations to match your exact business workflow.</p>
            </div>

            <div className="industries-grid">
              {[
                {
                  icon: Building2,
                  color: 'var(--brand)',
                  title: 'Hospitals, Clinics & Diagnostic Labs',
                  desc: '24/7 OPD front desk receptionist, doctor calendar scheduling, surgery counseling, and instant WhatsApp booking passes.'
                },
                {
                  icon: Home,
                  color: 'var(--brand-blue)',
                  title: 'Real Estate & Builders',
                  desc: 'Qualifies prospective buyers, answers floor plan & pricing queries, schedules in-person site visits, and syncs leads to your CRM.'
                },
                {
                  icon: ShoppingBag,
                  color: 'var(--brand-cyan)',
                  title: 'Retail, D2C & E-Commerce',
                  desc: '24/7 order tracking, delivery status updates, return/refund requests, store hours, and promotion inquiries.'
                },
                {
                  icon: GraduationCap,
                  color: '#d97706',
                  title: 'Schools, Colleges & Coaching Centers',
                  desc: 'Handles admission inquiries, course fee details, batch timings, and registers parents for counseling and campus visits.'
                },
                {
                  icon: Car,
                  color: '#dc2626',
                  title: 'Automotive Dealerships & Service Centers',
                  desc: 'Books car service slots, arranges doorstep vehicle pickup, schedules test drives, and provides insurance renewal quotes.'
                },
                {
                  icon: Landmark,
                  color: '#059669',
                  title: 'Finance, Banking & Insurance Agencies',
                  desc: 'Pre-screens loan applicants, explains policy terms, handles claim status updates, and verifies KYC documents.'
                }
              ].map((ind, i) => {
                const Icon = ind.icon;
                return (
                  <div
                    key={i}
                    style={{
                      background: '#ffffff',
                      border: '1px solid var(--brand-line)',
                      borderRadius: 16,
                      padding: 28,
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      transition: 'all .2s'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--brand-cyan)';
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.boxShadow = 'var(--shadow)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--brand-line)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    }}
                  >
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: 'var(--brand-soft)',
                      color: ind.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={24} />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>{ind.title}</h3>
                    <p style={{ fontSize: 14.5, color: 'var(--text)', lineHeight: 1.6, margin: 0 }}>{ind.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= UNIVERSAL SOFTWARE INTEGRATION ================= */}
        <section className="section section--soft" id="integrations">
          <div className="container">
            <div className="section__head">
              <span className="eyebrow">Universal CRM &amp; Software Bridge</span>
              <h2>Integrate your AI Voice Agent into ANY CRM, ERP, EMR or database</h2>
              <p>EaSee Mitra connects directly with your existing CRM and business dashboard via real-time REST webhooks. Zero vendor lock-in.</p>
            </div>

            <div className="integration-card">
              <div className="min-w-0">
                <h3 style={{ fontSize: 24, fontWeight: 800, color: 'var(--ink)', marginBottom: 12 }}>
                  Universal REST Endpoint Architecture
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text)', lineHeight: 1.6, marginBottom: 20 }}>
                  Whether your team uses Salesforce, HubSpot, Zoho CRM, LeadSquared, SAP, Shopify, KareXpert, Easee EMR, or a proprietary in-house dashboard—EaSee Mitra reads and writes live customer data through standard JSON endpoints.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
                    <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                    <span>Live slot &amp; inventory availability checks in under 200ms</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
                    <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                    <span>Instant CRM writeback for appointments, qualified leads, tickets &amp; bookings</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
                    <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                    <span>Automated post-call WhatsApp pass delivery via Easee Connects</span>
                  </div>
                </div>
              </div>

              {/* Code Box */}
              <div className="min-w-0" style={{
                background: '#0f172a',
                borderRadius: 14,
                padding: 20,
                color: '#e2e8f0',
                fontFamily: 'monospace',
                fontSize: 12,
                lineHeight: 1.5,
                boxShadow: 'var(--shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid #334155', paddingBottom: 10, marginBottom: 12 }}>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>Universal REST API Specification</span>
                  <button
                    onClick={handleCopyCode}
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      color: '#ffffff',
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    {copiedCode ? <Check size={12} color="#4ade80" /> : <Copy size={12} />}
                    <span>{copiedCode ? 'Copied' : 'Copy API'}</span>
                  </button>
                </div>

                <pre style={{ margin: 0, overflowX: 'auto', maxWidth: '100%' }}>
{`POST /v1/integrations/booking
Host: api.easeemitra.com
Authorization: Bearer ec_live_sec_8932018471920

{
  "caller_phone": "+919840211982",
  "customer_name": "Ramesh Gupta",
  "business_type": "healthcare | realestate | retail | education | auto",
  "action": "book_appointment | site_visit | order_tracking",
  "booking_date": "2026-12-12",
  "slot_time": "11:30:00",
  "language": "hi-IN | ta-IN | te-IN | kn-IN | mr-IN | en-IN",
  "auto_whatsapp_dispatch": true
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* ================= WHY EASEE MITRA COMPARISON SECTION ================= */}
        <section className="section" id="why-easee-mitra" style={{ paddingBottom: 32 }}>
          <div className="container">
            <div className="section__head">
              <span className="eyebrow">Built For Top Call Resolution</span>
              <h2>Replace legacy IVR menus &amp; missed calls with EaSee Mitra</h2>
              <p>See how an intelligent AI receptionist and calling agent compares against traditional phone trees and manual call desks.</p>
            </div>

            <div className="comparison-grid">
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 26,
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Legacy Keypad IVR</div>
                <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 10 }}>"Press 1 for Sales, Press 2..."</h3>
                <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>
                  High caller drop-off, rigid menus, robotic recordings, zero CRM context, and frustrated customers waiting on hold.
                </p>
              </div>

              <div style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 26,
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Manual Front Desk Only</div>
                <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 10 }}>Limited Hours &amp; Missed Leads</h3>
                <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>
                  Missed after-hours calls, peak-hour busy lines, inconsistent CRM data entry, and high staffing overhead across languages.
                </p>
              </div>

              <div style={{
                background: 'linear-gradient(160deg, #1b2661 0%, #0a74a8 100%)',
                border: '1px solid var(--brand)',
                borderRadius: 16,
                padding: 26,
                color: '#ffffff',
                boxShadow: 'var(--shadow)'
              }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#67e8f9', textTransform: 'uppercase', marginBottom: 8 }}>
                  <ShieldCheck size={14} />
                  <span>EaSee Mitra AI Voice Agent</span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#ffffff', marginBottom: 10 }}>24/7 Human-Like Calling Voice</h3>
                <p style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.6 }}>
                  Unlimited concurrent inbound &amp; outbound calls, sub-700ms latency, 12+ Indian languages, instant CRM sync, and WhatsApp confirmations.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FAQ SECTION (2-Column Sticky Layout) ================= */}
        <section className="section" id="faq">
          <div className="container faq-wrap">
            <div className="faq-wrap__head">
              <span className="eyebrow">Questions</span>
              <h2>Frequently asked questions about EaSee Mitra</h2>
              <p>
                Can't find your answer?{' '}
                <a
                  href="https://wa.me/919676798811?text=Hi%2C%20I'd%20like%20a%20demo%20of%20EaSee%20Mitra%20AI%20Voice%20Agent."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat with us on WhatsApp
                </a>
                .
              </p>
            </div>

            <div className="faq">
              <details open>
                <summary>Why is EaSee Mitra considered one of the best AI voice agents and AI calling agents?</summary>
                <p>
                  EaSee Mitra (hosted on easee.live) combines a natural human-like calling voice, sub-700ms real-time turnaround latency (~645ms), fluent code-mixed Indian languages (Hindi, Hinglish, Tamil, Telugu, Kannada, Marathi, Bengali, Gujarati, and Indian English), and universal REST webhook integration into any CRM, ERP, or EMR.
                </p>
              </details>

              <details>
                <summary>Can EaSee Mitra work as a 24/7 AI receptionist for any business?</summary>
                <p>
                  Yes. EaSee Mitra acts as a 24/7 AI receptionist for clinics, hospitals, dental practices, real estate builders, retail &amp; e-commerce brands, schools &amp; coaching institutes, automotive dealerships, and finance agencies—answering calls, qualifying leads, booking appointments, and transferring urgent calls to humans.
                </p>
              </details>

              <details>
                <summary>Can the AI voice agent integrate with our existing CRM, ERP, EMR or dashboard?</summary>
                <p>
                  Yes. EaSee Mitra connects via open REST APIs and webhooks to Salesforce, Zoho CRM, HubSpot, LeadSquared, SAP, Shopify, Practo, Easee EMR, or any custom in-house database so leads, appointments, and call notes sync automatically in real time.
                </p>
              </details>

              <details>
                <summary>Which Indian languages and regional accents does the calling voice support?</summary>
                <p>
                  EaSee Mitra supports Hindi, Hinglish, Indian English, Tamil, Tanglish, Telugu, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi, Odia, and Assamese—understanding Indian names, pin codes, addresses, and natural code-mixing.
                </p>
              </details>

              <details>
                <summary>Does EaSee Mitra handle both inbound AI reception and outbound AI calling?</summary>
                <p>
                  Yes. You can deploy EaSee Mitra for 24/7 inbound AI reception, customer support, and appointment scheduling, as well as outbound AI calling campaigns for lead qualification, appointment reminders, feedback, and payment or renewal follow-ups.
                </p>
              </details>

              <details>
                <summary>Can we use our existing business phone number?</summary>
                <p>
                  Yes. Forward your existing PRI line, SIP trunk, landline, or mobile number directly to EaSee Mitra, or provision dedicated 10-digit virtual Indian numbers and toll-free numbers with zero hardware required.
                </p>
              </details>

              <details>
                <summary>How fast does the AI calling voice respond during a live conversation?</summary>
                <p>
                  EaSee Mitra delivers sub-700ms roundtrip turnaround latency (~645ms) with smart interruption handling, so callers experience smooth, natural human conversational flow without awkward pauses.
                </p>
              </details>

              <details>
                <summary>What happens if a customer needs urgent human assistance?</summary>
                <p>
                  EaSee Mitra monitors conversation intent and sentiment in real time. When a caller asks for a manager or reports an urgent issue, the call is warm-transferred to your staff with complete transcripts and WhatsApp alerts.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* ================= CONTACT US SECTION ================= */}
        <section className="section section--soft" id="contact">
          <div className="container">
            <div className="section__head">
              <span className="eyebrow">Get In Touch</span>
              <h2>Contact EaSee Mitra &amp; Easee Innovative Solutions</h2>
              <p>
                Speak with our voice AI &amp; CRM integration specialists for custom AI voice agents, telephony setup, or live demos.
              </p>
            </div>

            <div className="contact-grid">
              {/* Left Column: Direct Contact Details & Office Address */}
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--brand-line)',
                borderRadius: 20,
                padding: 30,
                boxShadow: 'var(--shadow)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24
              }}>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>
                    Direct Support &amp; Office
                  </h3>
                  <p style={{ fontSize: 14.5, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 22 }}>
                    Reach us directly by email, phone, or WhatsApp, or visit our Visakhapatnam headquarters.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <a
                      href="mailto:support@easeeconnects.com"
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 14, textDecoration: 'none', color: 'var(--ink)' }}
                    >
                      <div style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: 'var(--brand-soft)',
                        color: 'var(--brand)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <Mail size={20} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Email Support</div>
                        <div style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--brand)' }}>support@easeeconnects.com</div>
                      </div>
                    </a>

                    <a
                      href="tel:+919676798811"
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 14, textDecoration: 'none', color: 'var(--ink)' }}
                    >
                      <div style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: 'var(--brand-soft)',
                        color: 'var(--brand-cyan)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <Phone size={20} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Phone &amp; WhatsApp</div>
                        <div style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--ink)' }}>+91 96767 98811</div>
                      </div>
                    </a>

                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                      <div style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: 'var(--brand-soft)',
                        color: 'var(--brand-blue)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <MapPin size={20} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Office Address</div>
                        <address style={{ fontStyle: 'normal', fontSize: 14, color: 'var(--text)', lineHeight: 1.6 }}>
                          Plot No 36, Main Road, opposite Kodanda Ramalayam Community Hall, Revenue Colony, Vishalakshi Nagar, Visakhapatnam, Andhra Pradesh 530043, India
                        </address>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
                  <a
                    className="btn btn--primary"
                    href="https://wa.me/919676798811?text=Hi%2C%20I%20would%20like%20to%20know%20more%20about%20EaSee%20Mitra%20AI%20Voice%20Agents."
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageSquare size={16} />
                    <span>WhatsApp +91 96767 98811</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setShowBookDemoModal(true)}
                  >
                    <CalendarCheck size={16} />
                    <span>Book a 15-Min Demo</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Contact / Callback Request Form */}
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--brand-line)',
                borderRadius: 20,
                padding: 30,
                boxShadow: 'var(--shadow)'
              }}>
                {contactSent ? (
                  <div style={{ textAlign: 'center', padding: '28px 12px' }}>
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
                      Message Received!
                    </h3>
                    <p style={{ fontSize: 14.5, color: 'var(--text)', lineHeight: 1.6, marginBottom: 20 }}>
                      Thank you for contacting EaSee Mitra. Our team will reach out shortly, or call us directly at <strong>+91 96767 98811</strong>.
                    </p>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => setContactSent(false)}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <h3 style={{ fontSize: 21, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
                        Request a Callback
                      </h3>
                      <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                        Tell us your business use case and preferred CRM/EMR.
                      </p>
                    </div>

                    {contactError && (
                      <div style={{
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#dc2626',
                        padding: '9px 12px',
                        borderRadius: 9,
                        fontSize: 13
                      }}>
                        {contactError}
                      </div>
                    )}

                    <div className="modal-grid-2">
                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Full name"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            borderRadius: 10,
                            border: '1px solid var(--brand-line)',
                            fontSize: 14,
                            color: 'var(--ink)',
                            outline: 'none'
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="+91 96767 98811"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            borderRadius: 10,
                            border: '1px solid var(--brand-line)',
                            fontSize: 14,
                            color: 'var(--ink)',
                            outline: 'none'
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                        Work Email
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@company.com"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--brand-line)',
                          fontSize: 14,
                          color: 'var(--ink)',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 5 }}>
                        Requirement / Message
                      </label>
                      <textarea
                        rows={3}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Need a 24/7 AI voice receptionist, outbound calling agent, or CRM sync..."
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--brand-line)',
                          fontSize: 14,
                          color: 'var(--ink)',
                          outline: 'none',
                          resize: 'vertical'
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactSubmitting}
                      className="btn btn--cyan btn--lg"
                      style={{ width: '100%' }}
                    >
                      <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
                      <ArrowRight size={17} />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================= FINAL CTA BANNER ================= */}
        <section style={{
          background: 'linear-gradient(135deg, #1b2661 0%, #121a47 60%, #0a74a8 100%)',
          color: '#ffffff',
          padding: '72px 0',
          textAlign: 'center'
        }}>
          <div className="container" style={{ maxWidth: 840 }}>
            <h2 style={{ fontSize: 'clamp(28px, 3.8vw, 44px)', fontWeight: 800, color: '#ffffff', marginBottom: 16 }}>
              Ready to deploy EaSee Mitra — your 24/7 AI Voice Agent &amp; Receptionist?
            </h2>
            <p style={{ fontSize: 17, color: '#cbd5e1', marginBottom: 30, lineHeight: 1.6 }}>
              Go live in less than 24 hours at easee.live. Connects to your phone numbers, speaks all Indian languages, and integrates into your CRM/ERP/EMR seamlessly.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn--cyan btn--lg"
                onClick={() => setShowBookDemoModal(true)}
              >
                Schedule a 15-Minute Demo
              </button>
              <a
                className="btn btn--ghost btn--lg"
                href="https://easeeconnects.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit Easee Connects <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER (4-Column Layout matching Easee Connects) ================= */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            {/* Column 1: Brand & Description */}
            <div>
              <div style={{ marginBottom: 16 }}>
                <EaseeLiveLogo size="sm" variant="dark" />
              </div>
              <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.65, maxWidth: 320 }}>
                AI Voice Agent, AI Calling Agent &amp; 24/7 AI Receptionist platform for every business. Fluent in 12+ Indian languages with real-time CRM, ERP, EMR &amp; WhatsApp automation.
              </p>
            </div>

            {/* Column 2: Product */}
            <div>
              <h3 className="footer-col__title">Product</h3>
              <div className="footer-link-list">
                <a href="#features">Features</a>
                <a href="#languages">Indian Languages</a>
                <a href="#industries">Industries</a>
                <a href="#integrations">CRM Integrations</a>
                <a href="#faq">FAQ</a>
              </div>
            </div>

            {/* Column 3: Legal */}
            <div>
              <h3 className="footer-col__title">Legal</h3>
              <div className="footer-link-list">
                <a href="https://easeeconnects.com/privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
                <a href="https://easeeconnects.com/terms.html" target="_blank" rel="noopener noreferrer">Terms of Service</a>
                <a href="https://easeeconnects.com/refund-policy.html" target="_blank" rel="noopener noreferrer">Refund &amp; Cancellation</a>
                <a href="https://easeeconnects.com/shipping-policy.html" target="_blank" rel="noopener noreferrer">Shipping &amp; Delivery</a>
                <a href="https://easeeconnects.com/data-deletion.html" target="_blank" rel="noopener noreferrer">Data Deletion</a>
              </div>
            </div>

            {/* Column 4: Contact */}
            <div>
              <h3 className="footer-col__title">Contact</h3>
              <div className="footer-link-list" style={{ gap: 12 }}>
                <a href="mailto:support@easeeconnects.com">support@easeeconnects.com</a>
                <a href="tel:+919676798811">+91 96767 98811</a>
                <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.6, fontSize: 13.5 }}>
                  Plot No 36, Main Road, opposite Kodanda Ramalayam Community Hall, Revenue Colony, Vishalakshi Nagar, Visakhapatnam, Andhra Pradesh 530043, India
                </p>
                <a href="#contact" style={{ color: '#ffffff', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <span>Contact us</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div>© {new Date().getFullYear()} Easee Innovative Solutions. All rights reserved.</div>
            <div>
              EaSee Mitra &amp; EaSee Live (<a href="https://easee.live/" style={{ color: '#cbd5e1', textDecoration: 'none' }}>easee.live</a>) — AI Voice Agent, AI Calling Agent &amp; Healthcare CRM suite powered by{' '}
              <a href="https://easeeconnects.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>Easee Connects</a>.
            </div>
          </div>
        </div>
      </footer>

      {/* Book a Demo Modal (Captures Leads to /api/leads) */}
      <BookDemoModal
        isOpen={showBookDemoModal}
        onClose={() => setShowBookDemoModal(false)}
        onLeadCreated={(lead) => setLeads(prev => [lead, ...prev])}
      />

      {/* Interactive Voice Call Test Modal (Triggered by "Try Interactive Call") */}
      {showVoiceCallModal && (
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
            if (e.target === e.currentTarget) {
              if (isCalling) toggleCall();
              setShowVoiceCallModal(false);
            }
          }}
        >
          <div style={{
            background: '#0c1230',
            borderRadius: 20,
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: 'var(--shadow-lg)',
            overflowY: 'auto',
            maxHeight: '92vh',
            color: '#ffffff',
            maxWidth: 520,
            width: '100%'
          }}>
            <div style={{
              background: '#121a47',
              padding: '12px 18px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
                Interactive AI Voice Agent Test
              </div>
              <button
                onClick={() => {
                  if (isCalling) toggleCall();
                  setShowVoiceCallModal(false);
                }}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: 8,
                  width: 30,
                  height: 30,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
                {[
                  { id: 'healthcare', label: '🏥 Healthcare' },
                  { id: 'realestate', label: '🏠 Real Estate' },
                  { id: 'retail', label: '🛍️ Retail' },
                  { id: 'education', label: '🎓 Education' },
                  { id: 'auto', label: '🚗 Auto' }
                ].map(ind => (
                  <button
                    key={ind.id}
                    onClick={() => setSelectedIndustry(ind.id as IndustryMode)}
                    style={{
                      background: selectedIndustry === ind.id ? 'var(--brand-cyan)' : 'rgba(255,255,255,0.08)',
                      color: selectedIndustry === ind.id ? '#ffffff' : '#cbd5e1',
                      border: 'none',
                      padding: '5px 10px',
                      borderRadius: 7,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {ind.label}
                  </button>
                ))}
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 12,
                padding: '10px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>{currentDemo.name}</div>
                  <div style={{ fontSize: 11.5, color: '#38bdf8' }}>{currentDemo.role}</div>
                </div>
                <span style={{
                  background: 'rgba(16, 176, 202, 0.2)',
                  color: '#38bdf8',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 6
                }}>
                  All Indic Languages • 8kHz
                </span>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 12,
                padding: 12,
                maxHeight: 160,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 8
              }}>
                {transcript.map((msg, idx) => (
                  <div key={idx} style={{ textAlign: msg.speaker === 'agent' ? 'left' : 'right' }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: msg.speaker === 'agent' ? '#38bdf8' : '#a5b4fc', textTransform: 'uppercase' }}>
                      {msg.speaker === 'agent' ? currentDemo.name.split(' ')[0] + ' (Agent)' : 'Customer'} • {msg.time}
                    </span>
                    <div style={{
                      background: msg.speaker === 'agent' ? 'rgba(16, 176, 202, 0.2)' : 'rgba(255, 255, 255, 0.12)',
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontSize: 12.5,
                      color: '#ffffff',
                      lineHeight: 1.45,
                      marginTop: 2,
                      display: 'inline-block',
                      maxWidth: '92%'
                    }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={toggleCall}
                style={{
                  width: '100%',
                  background: isCalling ? '#dc2626' : 'linear-gradient(180deg, #12c4e2, #10b0ca)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '11px 18px',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8
                }}
              >
                {isCalling ? <><PhoneOff size={16} /><span>End Voice Call</span></> : <><Phone size={16} /><span>Start Live Call ({currentDemo.name.split(' ')[0]})</span></>}
              </button>

              {isCalling && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleSimulateTurn(currentDemo.sampleCaller)}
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
                    "{currentDemo.sampleCaller.slice(0, 32)}..."
                  </button>
                  <button
                    onClick={() => handleSimulateTurn(currentDemo.confirmText)}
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
                    "{currentDemo.confirmText}"
                  </button>
                </div>
              )}

              <div style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 10,
                padding: 10,
                fontSize: 11.5
              }}>
                <span style={{ color: '#38bdf8', fontWeight: 700 }}>
                  ⚡ Software Hook: {endpointEvent || currentDemo.endpoint}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
