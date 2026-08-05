# ArthaAI — Voice-First Financial Advisor for India's Informal Workers

> Capstone Project | BITSoM 2026 | AI Product Management

**ArthaAI** is a multilingual, voice-first financial guidance app for India's 500M+ informal workers — daily wage earners, migrant workers, and first-generation smartphone users who are excluded from financial services due to language, literacy, and confidence barriers.

---

## Live Demo

| Resource | URL |
|----------|-----|
| **Live App** | https://borntowin555.github.io/arthaai-financial-advisor/prototype/artha-ai-prototype_3.html |
| **Short Link** | https://bit.ly/arthaai-demo |
| **Backend API** | https://arthaai-server.onrender.com/health |
| **GitHub Repo** | https://github.com/BornToWin555/arthaai-financial-advisor |

> **Note for evaluators:** The backend runs on Render's free tier and may take 30–50 seconds to wake up on first request. This is expected — subsequent responses are instant.

---

## What It Does

| Feature | Description |
|---------|-------------|
| Voice Input | Ask questions by speaking in your language |
| AI Answers | Claude (Anthropic) answers in the **same language** you selected — enforced via language-specific system prompt |
| 13 Languages | Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Urdu, Punjabi, Odia, Assamese, English |
| Scam Checker | Paste a suspicious message — AI detects if it's a scam |
| Remittance Guide | Compares UPI, IMPS, and agent costs for sending money home |
| Scheme Finder | Explains Jan Dhan, e-Shram, PMSBY, APY eligibility in plain language — all card names, descriptions, and chatbot responses in native script |
| Signup Flow | Name, phone, occupation, state — with voice input per field |
| Nearby Finder | Locates nearest bank branch, ATM, or post office — location replies in all 13 languages |
| Splash Screen | ArthaAI SVG logo (silver A + green ₹ disc + bar chart) with 12-language brand-name flash animation on app open |
| Trial Offer | Post-OTP welcome screen — "30 Days Free / ₹19 per month" in user's selected language (all 13 supported) |

---

## Folder Structure

```
arthaai-financial-advisor/
│
├── README.md                          ← You are here
├── DESIGN_SYSTEM.md                   ← Design tokens, components, patterns
├── kpis.md                            ← Success metrics and KPIs
├── user-journey.md                    ← User personas and journey map
├── .gitignore
│
├── prototype/                         ← Frontend (static HTML/CSS/JS)
│   ├── artha-ai-prototype_3.html      ★ MAIN MVP — open this in Chrome
│   └── README.md                      ← Prototype usage guide
│
├── server/                            ← Backend (Node.js/Express proxy)
│   ├── index.js                       ← Express server → Anthropic Claude API
│   ├── package.json                   ← Dependencies
│   ├── .env.example                   ← Copy to .env and add API key
│   └── README.md                      ← Server setup and deployment guide
│
├── docs/                              ← Product and technical documentation
│   ├── DEPLOYMENT.md                  ← How to deploy (Render + GitHub Pages)
│   ├── claude-api-integration.md      ← AI integration technical spec
│   ├── service-blueprint-v1.html      ← Service blueprint with satisfaction curve
│   └── screen-flow-journey-mapping-v1.html  ← 11-screen user journey map
│
├── prd/                               ← Product Requirements Documents
│   └── README.md                      ← PRD index
│
└── _archive/                          ← Superseded files (kept for reference)
    └── README.md                      ← Archive index
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML5, CSS3, JavaScript (ES6+) — single file |
| Voice Input | Web Speech API (`SpeechRecognition`) |
| Text-to-Speech | Web Speech API (`SpeechSynthesis`) |
| AI Backend | Anthropic Claude API (`claude-haiku-4-5-20251001`) |
| Proxy Server | Node.js + Express |
| Frontend Hosting | GitHub Pages |
| Backend Hosting | Render.com (free tier) |

---

## Running Locally

### Option A — Quickest (no AI, opens direct)
```
Open prototype/artha-ai-prototype_3.html directly in Chrome
```
Voice and UI work. AI responses will fail without the server.

### Option B — Full stack (AI enabled)
```bash
# 1. Start the server
cd server
npm install
cp .env.example .env
# Edit .env — add your ANTHROPIC_API_KEY
node index.js

# 2. Open the prototype
# Open prototype/artha-ai-prototype_3.html in Chrome
# Or serve via HTTP to avoid mic permission issues:
npx serve prototype
```

See `server/README.md` for full server setup. See `docs/DEPLOYMENT.md` for production deployment.

---

## Project Context

**Course:** AI Product Management — BITSoM 2026
**Problem:** 500M+ informal workers in India cannot access financial guidance due to language and literacy barriers
**Solution:** Voice-first AI advisor that works in 13 languages, explains financial concepts simply, and detects scams
**AI Model:** Anthropic Claude (Haiku) — chosen for speed, cost, and multilingual capability
**MVP Status:** Fully deployed. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for architecture.

---

## Recent Changes

| Date | What Changed |
|------|-------------|
| 2026-08-05 | Full i18n for all 13 languages — scheme/savings card names, chatbot title/subtitle/greeting, context chips for ta/gu/ur/kn/or/ml/pa |
| 2026-08-05 | **Fix:** AI chatbot now always responds in the user's selected language — removed false-positive location detection for financial terms like "बैंकिंग"; all 13 languages now covered in location reply functions |
| 2026-08-05 | **Splash redesign:** Real ArthaAI SVG logo (silver A, green ₹ disc, bar chart+arrow), 12-language brand-name flash (~148ms each), `--lime-ink` design-system background |
| 2026-08-05 | **Trial screen:** Post-OTP welcome offer screen in all 13 languages — "30 Days Free, ₹19/month after trial" — language-aware via `TRIAL_STRINGS` object |

---

## Security Notes

- The Anthropic API key is **never** in the frontend code
- The key lives only in `server/.env` (gitignored) or as a Render environment variable
- `.env` is excluded from git via `.gitignore`
- Evaluators must supply their own key — see `server/.env.example`
