export interface VoiceAgent {
  id: string;
  name: string;
  role: string;
  description: string;
  language: string;
  languageCode: string;
  voiceName: string;
  voiceGender: 'female' | 'male';
  voiceTone: string;
  systemPrompt: string;
  temperature: number;
  interruptionSensitivity: number; // 0 to 1
  silenceThresholdMs: number;
  latencyMode: 'ultra_fast' | 'balanced' | 'high_fidelity';
  neuralDeploymentId: string;
  status: 'deployed' | 'draft' | 'testing';
  assignedNumber: string;
  autoWhatsAppFollowup: boolean;
  tools: AgentTool[];
  knowledgeBases: string[];
}

export interface AgentTool {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  method: 'GET' | 'POST';
  enabled: boolean;
}

export interface CallLog {
  id: string;
  timestamp: string;
  callerNumber: string;
  agentId: string;
  agentName: string;
  durationSeconds: number;
  language: string;
  disposition: string;
  sentiment: 'positive' | 'neutral' | 'urgent' | 'negative';
  sentimentScore: number;
  cost: number;
  audioUrl?: string;
  whatsAppStatus: 'delivered' | 'pending' | 'failed' | 'not_configured';
  transcript: TranscriptMessage[];
  latency: {
    sttMs: number;
    llmMs: number;
    ttsMs: number;
    totalMs: number;
  };
}

export interface TranscriptMessage {
  speaker: 'agent' | 'caller';
  text: string;
  timestamp: string;
}

export interface FlowNode {
  id: string;
  title: string;
  type: 'greeting' | 'intent' | 'condition' | 'tool_call' | 'whatsapp' | 'handoff' | 'end';
  description: string;
  content: string;
  nextStepId?: string;
}

export interface TelephonyNumber {
  id: string;
  phoneNumber: string;
  provider: 'Exotel' | 'Twilio' | 'Tata Smartflo' | 'Plivo';
  agentId: string;
  agentName: string;
  type: 'Inbound' | 'Outbound' | 'Bidirectional';
  status: 'active' | 'configuring';
  monthlyRent: number;
}

export interface DemoLead {
  id: string;
  tenantId: string;
  fullName: string;
  phone: string;
  email: string;
  businessName: string;
  businessType: string;
  requirement: string;
  demoDate: string;
  demoTimeSlot: string;
  preferredLanguage: string;
  preferredTime: string;
  source: string;
  status: 'new' | 'contacted' | 'demo_scheduled' | 'converted';
  notes: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface TenantSession {
  id: string;
  name: string;
  industry: string;
  wallet_balance: number;
  api_key: string;
}

