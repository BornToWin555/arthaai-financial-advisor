# ArthaAI — Financial Advisor for India's Informal Workers

> **Voice-first, multilingual financial empowerment for India's 500M+ daily wage earners, migrant workers, and first-generation smartphone users.**

---

## What it does

India's informal workers are financially excluded — not because tools don't exist, but because every tool assumes English fluency, document literacy, and smartphone confidence. ArthaAI removes all three barriers:

- **Ask by voice** in your own language — Hindi, Tamil, Telugu, Bengali, and 9 more
- **Get plain-language answers** powered by Claude AI (Anthropic)
- **Learn banking basics** — how to open an account, use an ATM, send money home cheaply
- **Discover schemes** — PM Jan Dhan, PMSBY, APY, e-Shram eligibility explained in steps
- **Protect yourself** — AI-powered scam message detection

---

## Live Demo

Open `prototype/artha-ai-prototype_3.html` in Chrome.
Requires the API proxy server running — see [Server Setup](#server-setup).

---

## Folder Structure

```
ArthaAI-Financial-Advisor/
│
├── prototype/                         # ← HTML prototypes (open in Chrome)
│   ├── artha-ai-prototype_3.html      # ★ MAIN — Voice + Claude API integrated
│   ├── arthaai-demo.html              # v1 — React/Babel prototype (no server needed)
│   └── README.md                      # Prototype guide
│
├── server/                            # ← Node.js API proxy (keeps key server-side)
│   ├── index.js                       # Express server → Anthropic Claude API
│   ├── package.json
│   ├── .env.example                   # Copy to .env and add your API key
│   └── README.md                      # Server setup guide
│
├── docs/                              # ← Product documentation
│   ├── service-blueprint-v1.html      # Service blueprint with satisfaction curve
│   ├── screen-flow-journey-mapping-v1.html  # 11-screen journey map
│   ├── claude-api-integration.md      # API integration technical spec
│   ├── voice-api-setup.md             # Voice + CORS setup guide
│   ├── user-journey.md                # User personas and journey
│   ├── kpis.md                        # Success metrics and KPIs
│   └── DESIGN_SYSTEM.md              # Design tokens, components, typography
│
├── prd/                               # ← Product Requirements Documents
│   └── ArthaAI-PRD-v2.md             # PRD v2 — full feature specification
│
├── RUNBOOK.md                        # ← Non-technical reviewer guide
└── README.md                          # ← You are here
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Vanilla HTML/CSS/JS — zero build step, runs directly in browser |
| **Voice Input (STT)** | Web Speech API — `SpeechRecognition` (Chrome/Edge) |
| **Voice Output (TTS)** | Web Speech API — `speechSynthesis`, gender-aware voice selection |
| **AI Backend** | Anthropic Claude (`claude-haiku-4-5`) via Node.js proxy |
| **API Proxy** | Node.js + Express — keeps API key server-side |
| **Languages** | 12 Indian languages with BCP-47 voice codes |
| **Design** | Dark theme, `--lime` accent, Sora + Inter fonts |

---

## Server Setup

The prototype connects to a local Node.js proxy that forwards requests to the Anthropic Claude API. This keeps your API key off the client.

### 1. Install dependencies

```bash
cd server
npm install
```

### 2. Set your API key

```bash
cp .env.example .env
# Open .env and paste your Anthropic API key
```

### 3. Fix CORS for local file access

Open `server/index.js` and update the `cors()` call:

```javascript
app.use(cors({
  origin: function(origin, callback) {
    // Allow file:// (null origin), localhost, and Postman
    if (!origin || origin === 'null' || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS blocked'));
    }
  }
}));
```

### 4. Start the server

```bash
node index.js
# → ArthaAI server running on port 3001
```

### 5. Open the prototype

**Best (no repeated mic prompts):**
```bash
# In the prototype/ folder:
npx serve .
# Open http://localhost:3000/artha-ai-prototype_3.html
```

**Quick (direct file open):**
Open `prototype/artha-ai-prototype_3.html` directly in Chrome — the CORS fix in step 3 is required.

---

## Key Features

| Feature | Implementation |
|---|---|
| 🎤 Voice Q&A | Web Speech API STT → Claude Haiku → TTS response |
| 🌐 12 Languages | BCP-47 locale codes, `lang` state persists throughout session |
| 👤 Gender-aware TTS | Profile gender → male/female voice selection |
| 🛡️ Scam Checker | Claude AI analyses suspicious messages, speaks result |
| 📱 Per-field mic | Name mic fills name only; phone mic validates 10 digits |
| 💸 Remittance Compare | Live slider compares agent vs UPI cost savings |
| 📊 Wage Tracker | Log daily earnings by voice or tap |
| 🏛️ Scheme Finder | Filter by income + home state → eligible schemes |

---

## AI Integration

```
User speaks → Web Speech API (STT)
                    ↓
            localhost:3001/api/chat   ← Node proxy (index.js)
                    ↓
        Anthropic Claude API (claude-haiku-4-5)
                    ↓
          Response (markdown/emoji stripped)
                    ↓
         Web Speech API (TTS) → User hears answer
```

The system prompt is built dynamically per user:
- **Language** — respond only in user's selected language
- **Persona** — occupation + home state shape the answer context
- **Scope** — bank accounts, remittance, government schemes only
- **Safety** — never ask for OTP/PIN; redirect off-topic queries

---

## Screens

| # | Screen | Voice Feature |
|---|---|---|
| 1 | Language Select | Mic FAB → select language by voice |
| 2 | Welcome / Auth | Mic FAB → open AI assistant |
| 3 | Sign Up | Per-field mics → fill name & validate phone |
| 4 | OTP Verify | Voice OTP entry |
| 5 | Home Dashboard | Mic FAB → AI assistant |
| 6 | Learn & Tools | Voice explain + Scam AI checker |
| — | AI Assistant Panel | Full voice Q&A with Claude, suggested chips |

---

## Assessment Notes (Bitsom Masai)

This submission demonstrates:

1. **AI Product Management** — PRD v2 with problem statement, personas, KPIs, AI/ML risk assessment (`prd/`)
2. **Prototype Design** — Full 6-screen interactive prototype with real API integration (`prototype/`)
3. **Service Design** — Service blueprint, user journey map, outcomes & behaviours (`docs/`)
4. **Technical Depth** — Working Claude API integration with proxy server, CORS handling, gender-aware TTS (`server/`)
5. **User Research** — Migrant worker personas, financial exclusion pain points, delight moments (`docs/user-journey.md`)

---

## Languages Supported

English · हिंदी · தமிழ் · తెలుగు · বাংলা · മലയാളം · ಕನ್ನಡ · मराठी · ગુજરાતી · ਪੰਜਾਬੀ · ଓଡ଼ିଆ · اردو

---

## Team

| Role | Contribution |
|---|---|
| AI Product Manager | PRD, strategy, KPIs, service blueprint, AI integration spec |
| Prototype Developer | UI/UX design, HTML prototype, voice API wiring |

---

*Built for Bitsom Masai Capstone 2026 — ArthaAI Financial Advisor*
