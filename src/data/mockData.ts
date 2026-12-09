import { VoiceAgent, CallLog, FlowNode, TelephonyNumber } from '../types';

export const INITIAL_AGENTS: VoiceAgent[] = [
  {
    id: 'agent-priya-01',
    name: 'Priya — Clinical Receptionist',
    role: 'OPD Appointment & Triage Desk',
    description: 'Empathetic voice receptionist handling patient inquiries, appointment scheduling, and doctor availability in fluent Hinglish.',
    language: 'Hindi + English Mixed (Hinglish)',
    languageCode: 'hi-IN',
    voiceName: 'Priya (Easee Neural v2)',
    voiceGender: 'female',
    voiceTone: 'Warm, empathetic, professional receptionist',
    systemPrompt: `You are Priya, the friendly digital receptionist at Easee Eye & Multispecialty Hospital.
Your responsibility:
1. Greet the patient warmly and understand their eye health complaints (e.g., blurry vision, cataract screening, glaucoma followup).
2. Look up open slots for Dr. Arvind Sharma (Cataract & Cornea) or Dr. Meenakshi Sundaram (Retina).
3. If they want an appointment, confirm date and preferred time slot.
4. Keep spoken responses short (max 2 sentences) to maintain snappy conversational latency.
5. If the caller reports sudden severe eye pain or vision loss, trigger immediate emergency triage and human transfer.`,
    temperature: 0.3,
    interruptionSensitivity: 0.75,
    silenceThresholdMs: 450,
    latencyMode: 'ultra_fast',
    neuralDeploymentId: 'el_dep_9841_live',
    status: 'deployed',
    assignedNumber: '+91 80 4719 3200',
    autoWhatsAppFollowup: true,
    tools: [
      {
        id: 'tool-check-slot',
        name: 'check_doctor_availability',
        description: 'Checks live open appointment slots in Hospital EMR',
        endpoint: 'https://api.easeehospital.com/v1/slots',
        method: 'GET',
        enabled: true,
      },
      {
        id: 'tool-book-slot',
        name: 'confirm_appointment_booking',
        description: 'Reserves the slot and generates patient token number',
        endpoint: 'https://api.easeehospital.com/v1/appointments',
        method: 'POST',
        enabled: true,
      },
      {
        id: 'tool-transfer-call',
        name: 'escalate_to_medical_officer',
        description: 'Warm transfers the telephony call to emergency duty doctor',
        endpoint: 'https://api.easeemitra.com/v1/telephony/transfer',
        method: 'POST',
        enabled: true,
      }
    ],
    knowledgeBases: ['Hospital OPD Timings & Doctors Directory 2026.pdf', 'Cataract Surgery Packages & Insurance FAQs.pdf']
  },
  {
    id: 'agent-rohan-02',
    name: 'Rohan — Insurance & TPA Counselor',
    role: 'Cashless Mediclaim Inquiries',
    description: 'Specialized voice agent explaining cashless hospitalisation eligibility, Star Health/Care Health TPA pre-authorization requirements.',
    language: 'Indian English',
    languageCode: 'en-IN',
    voiceName: 'Rohan (Easee Neural v2)',
    voiceGender: 'male',
    voiceTone: 'Calm, articulate, authoritative financial counselor',
    systemPrompt: `You are Rohan, Cashless Insurance & TPA Counselor at Easee Hospital.
Your goal is to guide patients regarding whether their health insurance policy (Star, HDFC Ergo, ICICI Lombard, Medi Assist, Paramount) is empanelled for cashless ophthalmic or daycare surgeries.
Ask for their TPA name and policy number, and inform them about pre-auth processing time (2 to 4 hours).`,
    temperature: 0.2,
    interruptionSensitivity: 0.65,
    silenceThresholdMs: 500,
    latencyMode: 'balanced',
    neuralDeploymentId: 'el_dep_4102_live',
    status: 'deployed',
    assignedNumber: '+91 80 4719 3201',
    autoWhatsAppFollowup: true,
    tools: [
      {
        id: 'tool-verify-tpa',
        name: 'check_tpa_empanelment',
        description: 'Checks insurance provider cashless clearance status',
        endpoint: 'https://api.easeehospital.com/v1/insurance/verify',
        method: 'GET',
        enabled: true,
      }
    ],
    knowledgeBases: ['Cashless Insurance & TPA List 2026.pdf']
  },
  {
    id: 'agent-kavya-03',
    name: 'Kavya — Post-Op Followup & Medicine Care',
    role: 'Automated Post-Surgery Check-in',
    description: 'Outbound voice bot calling post-cataract surgery patients on Day 1 and Day 7 to check eye drop adherence and red flag symptoms.',
    language: 'Tamil + English (Tanglish)',
    languageCode: 'ta-IN',
    voiceName: 'Kavya (Easee Neural v2)',
    voiceGender: 'female',
    voiceTone: 'Reassuring, caring, attentive nurse',
    systemPrompt: `You are Sister Kavya from Easee Hospital Post-Operative Care.
You are calling patients who had cataract surgery yesterday.
1. Inquire how the operated eye is feeling.
2. Confirm if they applied the prescribed antibiotic eye drops (Moxifloxacin) as instructed.
3. Check for severe pain, excessive redness, or flashing lights.
4. Record their response. If any red flag is reported, schedule immediate review.`,
    temperature: 0.25,
    interruptionSensitivity: 0.70,
    silenceThresholdMs: 450,
    latencyMode: 'ultra_fast',
    neuralDeploymentId: 'el_dep_6719_live',
    status: 'testing',
    assignedNumber: '+91 44 6902 1140',
    autoWhatsAppFollowup: true,
    tools: [
      {
        id: 'tool-log-vitals',
        name: 'log_post_op_feedback',
        description: 'Saves patient recovery score in electronic medical records',
        endpoint: 'https://api.easeehospital.com/v1/clinical/post-op',
        method: 'POST',
        enabled: true,
      }
    ],
    knowledgeBases: ['Post-Cataract Care Protocol & Drop Schedule.pdf']
  }
];

export const NEURAL_VOICES = [
  { id: 'priya', name: 'Priya', gender: 'Female', tone: 'Empathetic & Natural Receptionist', accent: 'North & Central India', recommended: true },
  { id: 'rohan', name: 'Rohan', gender: 'Male', tone: 'Calm, Articulate Counselor', accent: 'Urban Indian English / Hindi', recommended: true },
  { id: 'kavya', name: 'Kavya', gender: 'Female', tone: 'Warm & Reassuring Nurse', accent: 'South India / Tamil / Telugu', recommended: false },
  { id: 'arjun', name: 'Arjun', gender: 'Male', tone: 'Authoritative & Clear Desk', accent: 'Formal Corporate Hindi/English', recommended: false },
  { id: 'meera', name: 'Meera', gender: 'Female', tone: 'Gentle, Friendly Educator', accent: 'Pan-Indian Neutral', recommended: false },
  { id: 'vikram', name: 'Vikram', gender: 'Male', tone: 'Deep, Resolute Support', accent: 'North-West India', recommended: false }
];

export const INITIAL_CALL_LOGS: CallLog[] = [
  {
    id: 'call-98402-1101',
    timestamp: 'Today, 11:42 AM',
    callerNumber: '+91 98402 11982',
    agentId: 'agent-priya-01',
    agentName: 'Priya — Clinical Receptionist',
    durationSeconds: 105,
    language: 'Hinglish',
    disposition: 'Appointment Booked (Dr. Sharma)',
    sentiment: 'positive',
    sentimentScore: 0.94,
    cost: 2.10,
    whatsAppStatus: 'delivered',
    latency: {
      sttMs: 175,
      llmMs: 255,
      ttsMs: 215,
      totalMs: 645
    },
    transcript: [
      { speaker: 'agent', timestamp: '00:01', text: 'Namaste! Welcome to Easee Hospital. Main Priya hoon, aapki kya sahayata kar sakti hoon?' },
      { speaker: 'caller', timestamp: '00:06', text: 'Haan Priya ji, mere pitaji ko kal se right eye mein dhundhla dikh raha hai. Dr. Arvind Sharma ka appointment mil sakta hai kya?' },
      { speaker: 'agent', timestamp: '00:13', text: 'Zaroor, bilkul. Dr. Sharma kal subah OPD mein available hain. 11:30 AM ya 12:15 PM ka time aapke liye theek rahega?' },
      { speaker: 'caller', timestamp: '00:20', text: '11:30 AM perfect hai. Please book kar dijiye. Patient name Ramesh Gupta.' },
      { speaker: 'agent', timestamp: '00:27', text: 'Done! Ramesh Gupta ji ka appointment kal subah 11:30 AM confirm ho gaya hai. Main aapke WhatsApp par location aur booking token turant bhej rahi hoon.' },
      { speaker: 'caller', timestamp: '00:34', text: 'Thank you very much Priya ji, bahut badhiya service hai.' },
      { speaker: 'agent', timestamp: '00:38', text: 'Aapka swagat hai! Take care and have a wonderful day.' }
    ]
  },
  {
    id: 'call-97890-1102',
    timestamp: 'Today, 11:15 AM',
    callerNumber: '+91 97890 44210',
    agentId: 'agent-kavya-03',
    agentName: 'Kavya — Post-Op Followup',
    durationSeconds: 130,
    language: 'Tamil + English',
    disposition: 'Routine Post-Op Adherence Checked',
    sentiment: 'positive',
    sentimentScore: 0.89,
    cost: 2.60,
    whatsAppStatus: 'delivered',
    latency: {
      sttMs: 190,
      llmMs: 270,
      ttsMs: 220,
      totalMs: 680
    },
    transcript: [
      { speaker: 'agent', timestamp: '00:01', text: 'Vanakkam! Easee Hospital-le irundhu Nurse Kavya pesaren. Mr. Murugan kooda pesa mudiyuma?' },
      { speaker: 'caller', timestamp: '00:07', text: 'Aamaanga, Murugan dhaan pesaren.' },
      { speaker: 'agent', timestamp: '00:11', text: 'Nethu ungalukku right eye cataract surgery nadandhadhu illa? Ippo kannu epdi irukku sir? Valikudha?' },
      { speaker: 'caller', timestamp: '00:19', text: 'Ippo vali edhuvum illa ma. Light-ah water mattum varudhu.' },
      { speaker: 'agent', timestamp: '00:25', text: 'Light tearing normal dhaan sir. Doctor kudutha drops correct-ah 4 times podreengala?' },
      { speaker: 'caller', timestamp: '00:31', text: 'Kandippa ma, timing-ku potutu irukken.' },
      { speaker: 'agent', timestamp: '00:36', text: 'Super sir! Inaikku WhatsApp-la post-op care video anupren. Adha oru murai paathukonga. Take care!' }
    ]
  },
  {
    id: 'call-94441-1103',
    timestamp: 'Today, 10:50 AM',
    callerNumber: '+91 94441 55670',
    agentId: 'agent-rohan-02',
    agentName: 'Rohan — Insurance & TPA Counselor',
    durationSeconds: 52,
    language: 'Indian English',
    disposition: 'Star Health Cashless Inquiry',
    sentiment: 'neutral',
    sentimentScore: 0.76,
    cost: 1.05,
    whatsAppStatus: 'delivered',
    latency: {
      sttMs: 165,
      llmMs: 240,
      ttsMs: 205,
      totalMs: 610
    },
    transcript: [
      { speaker: 'agent', timestamp: '00:01', text: 'Hello and welcome to Easee Hospital TPA Desk. Rohan here. How may I assist your insurance query?' },
      { speaker: 'caller', timestamp: '00:07', text: 'Hi, does your hospital offer cashless admission for Star Health Senior Red Carpet policy?' },
      { speaker: 'agent', timestamp: '00:14', text: 'Yes, we are Tier-1 empanelled with Star Health for cashless claims. Pre-authorization takes approximately 2 to 3 hours.' },
      { speaker: 'caller', timestamp: '00:22', text: 'Great. Can you message me the required documents checklist on my phone?' },
      { speaker: 'agent', timestamp: '00:27', text: 'Certainly! I have initiated our TPA document checklist directly to your WhatsApp via Easee Connects. Have a good day!' }
    ]
  }
];

export const INITIAL_FLOW_NODES: FlowNode[] = [
  {
    id: 'node-1',
    title: '1. Warm Telephony Greeting',
    type: 'greeting',
    description: 'Greets caller, identifies clinic, and establishes conversational tone in Hinglish.',
    content: '"Namaste! Welcome to Easee Hospital. Main Priya hoon, aapki kya sahayata kar sakti hoon?"'
  },
  {
    id: 'node-2',
    title: '2. Intent & Medical Triage',
    type: 'intent',
    description: 'Classifies caller inquiry into Appointment, Emergency, Surgery Cost, or Insurance.',
    content: 'Branches: (A) Appointment Booking -> Node 3 | (B) Sudden Severe Eye Pain -> Emergency Handoff | (C) Insurance -> Rohan Bot'
  },
  {
    id: 'node-3',
    title: '3. Real-Time Slot Lookup (EMR)',
    type: 'tool_call',
    description: 'Invokes check_doctor_availability tool to retrieve real-time hospital calendar slots.',
    content: 'API GET /v1/slots?doctor_id=dr_arvind_sharma -> Returns [11:30 AM, 12:15 PM, 04:00 PM]'
  },
  {
    id: 'node-4',
    title: '4. Voice Slot Confirmation',
    type: 'condition',
    description: 'Proposes top 2 available slots to patient and captures audio affirmative consent.',
    content: '"Dr. Sharma kal subah 11:30 AM aur 12:15 PM available hain. Kaunsa time confirm karein?"'
  },
  {
    id: 'node-5',
    title: '5. Easee Connects WhatsApp Dispatch',
    type: 'whatsapp',
    description: 'Sends automated booking pass, Google Maps directions, and doctor bio to caller phone.',
    content: 'Easee Connects Cloud API: Template "appointment_confirmed_v2" sent to +91 caller mobile.'
  },
  {
    id: 'node-6',
    title: '6. Friendly Signoff & Disposition',
    type: 'end',
    description: 'Concludes voice session, records sentiment score, and frees telephony line.',
    content: '"Aapka swagat hai! Take care and have a wonderful day."'
  }
];

export const INITIAL_TELEPHONY_NUMBERS: TelephonyNumber[] = [
  {
    id: 'did-1',
    phoneNumber: '+91 80 4719 3200',
    provider: 'Exotel',
    agentId: 'agent-priya-01',
    agentName: 'Priya — Clinical Receptionist',
    type: 'Bidirectional',
    status: 'active',
    monthlyRent: 850
  },
  {
    id: 'did-2',
    phoneNumber: '+91 80 4719 3201',
    provider: 'Twilio',
    agentId: 'agent-rohan-02',
    agentName: 'Rohan — Insurance Counselor',
    type: 'Inbound',
    status: 'active',
    monthlyRent: 1100
  },
  {
    id: 'did-3',
    phoneNumber: '+91 44 6902 1140',
    provider: 'Tata Smartflo',
    agentId: 'agent-kavya-03',
    agentName: 'Kavya — Post-Op Followup',
    type: 'Outbound',
    status: 'active',
    monthlyRent: 950
  }
];


export const EASEE_VOICES = NEURAL_VOICES;
