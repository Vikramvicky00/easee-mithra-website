# EaSee Live — AI Voice Agent Platform

An unbranded, white-label AI Voice Agent Dashboard designed specifically for Indian healthcare and enterprise operations, powered by **Sarvam AI (Saaras STT, Bulbul v2 TTS, Samvaad)** and **Dograh** visual conversational orchestration, with the exact design system of **[Easee Connects](https://easeeconnects.com/)**.

---

## 🚀 Running Locally

The project is currently running locally at:
* **Local URL**: [http://localhost:5173/](http://localhost:5173/)
* **Network URL**: `http://192.168.1.50:5173/`

To start or restart manually:
```bash
cd "D:\easee live web"
npm install
npm run dev
```

To build for production:
```bash
npm run build
```

---

## 🌟 Key Features

1. **Brand Identity (Easee Connects Theme)**
   * Deep Navy (`#1b2661`), Vibrant Cyan (`#10b0ca`), Royal Blue (`#0a74a8`), and Plus Jakarta Sans + Inter typography.
   * Brand name: **EaSee Live**.

2. **Sarvam AI Voice Engine Integration**
   * **Bulbul v2 Voices**: High-fidelity Indian telephony voices (*Priya*, *Rohan*, *Kavya*, *Arjun*, *Meera*, *Vikram*).
   * **Languages Supported**: Hinglish, Tanglish, Indian English, Telugu, Kannada, Marathi, Bengali, Gujarati.
   * **Sub-700ms Latency Waterfall**: Saaras STT (~175ms) + Reasoning LLM (~255ms) + Bulbul TTS (~215ms) = **~645ms Roundtrip**.

3. **Live Voice Testing Bench (WebRTC / Mic Playground)**
   * Live interactive test calls right in the browser.
   * Real-time audio visualizer waveform.
   * Speaker transcript stream with caller vs agent dialogue.
   * Real-time latency waterfall telemetry.

4. **Visual Flow Builder (Dograh Engine)**
   * Visual node-based conversation editor.
   * Deterministic condition branching and clinical triage rules.
   * **LoopTalk AI-to-AI Testing**: Stress-test agents with simulated caller personas before deploying to telephony.

5. **Indian Telephony & BYOT**
   * Provision virtual Indian DIDs (`+91 80 4719 3200`).
   * Connect Exotel, Twilio Voice SIP, or Tata Tele Smartflo gateways.

6. **Call Intelligence & Diarized Recordings**
   * Stereo recordings and full transcripts.
   * Sentiment scoring (Positive, Neutral, Urgent).
   * Resolution categorization & containment rate metrics.

7. **Easee Connects WhatsApp Sync**
   * Automated post-call WhatsApp message dispatch (Appointment passes, doctor details, Google Maps clinic directions).
   * Webhook connection to `easeeconnects.com`.

8. **100% White-Label Multi-Tenant Architecture**
   * Master Sarvam API credentials managed securely on the backend.
   * Custom domains (e.g., `live.yourclinic.com`).
   * Configurable retail per-minute pricing and margin tracking.
