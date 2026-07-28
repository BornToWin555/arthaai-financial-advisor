# ArthaAI — Claude API Integration Document
**Document Type:** Prototype Dev Integration Guide  
**Version:** v1.0 | **Date:** 2026-07-12 | **Team:** ARTHANEERS  
**Course:** BITS Masai — Product Management in Agentic AI  
**Status:** Capstone Submission — Prototype Phase

---

## 1. Purpose of This Document

This document describes the complete technical integration of Anthropic's Claude AI into the ArthaAI prototype. It covers architecture decisions, step-by-step setup, all code required, system prompt design, testing, and the demo script.

The goal of this integration is to replace the hardcoded voice response in the ArthaAI prototype with a live AI response from Claude — enabling real financial Q&A in 12 Indian languages for our target personas (migrant workers).

**Three pain points this integration solves:**

| Pain Point | User Query Example | Claude's Role |
|---|---|---|
| Opening a bank account | "Bank account kaise kholein?" | Step-by-step Jan Dhan / zero-balance account guide |
| Transferring money home | "Ghar paise kaise bhejein saste mein?" | Compare UPI, NEFT, agent cost; recommend cheapest option |
| Government scheme eligibility | "Mujhe kaunsi sarkari yojana milegi?" | Check eligibility for PMJAY, Jan Dhan, e-Shram, ESI, PF |

---

## 2. Architecture Overview

### 2.1 High-Level Architecture Flow

```
Browser (arthaai-demo.html)
        ↓  sends user's voice query
index.js (your local server)
        ↓  attaches secret API key
Claude API (Anthropic's servers)
        ↓  returns AI response
index.js → back to browser → shown in chat bubble + spoken aloud
```

**In plain words:**
- The user speaks into the mic → their question is captured as text
- That text is sent to `index.js` running on your machine
- `index.js` securely attaches the API key and forwards it to Claude
- Claude generates a financial guidance response
- The response travels back to the browser, appears as a chat bubble, and is read aloud in the user's language

---

### 2.2 Why a Proxy Server?

The Claude API key must **never** be exposed in browser-side JavaScript — it would be visible to anyone who inspects the page. We solve this with a lightweight Node.js proxy server that:
- Receives requests from the React prototype (running in the browser)
- Attaches the secret API key server-side
- Forwards the request to Claude API
- Returns Claude's response to the browser

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER'S BROWSER                          │
│                                                                 │
│   ┌──────────────┐    voice/text     ┌──────────────────────┐  │
│   │ Web Speech   │ ─────────────────▶│   VoiceSheet.jsx     │  │
│   │ API (STT)    │                   │   (React Component)  │  │
│   └──────────────┘                   └──────────┬───────────┘  │
│                                                 │ POST /api/chat│
└─────────────────────────────────────────────────┼───────────────┘
                                                  │ (localhost:3001)
                                    ┌─────────────▼───────────────┐
                                    │   Node.js Proxy Server      │
                                    │   server/index.js           │
                                    │                             │
                                    │   - Reads ANTHROPIC_API_KEY │
                                    │   - Builds system prompt    │
                                    │   - Calls Claude API        │
                                    └─────────────┬───────────────┘
                                                  │ HTTPS
                                    ┌─────────────▼───────────────┐
                                    │   Anthropic Claude API      │
                                    │   claude-haiku-4-5          │
                                    │   (fast + low cost)         │
                                    └─────────────────────────────┘
```

### 2.2 Data Flow — Step by Step

1. User taps the mic button in VoiceSheet
2. Web Speech API captures voice → converts to text (STT)
3. VoiceSheet sends the text + user's language + persona context to `/api/chat`
4. Node.js proxy receives the request, builds a system prompt, calls Claude API
5. Claude returns a financial guidance response in plain language
6. Proxy sends response back to VoiceSheet
7. VoiceSheet displays the response in the chat bubble
8. `speakText()` reads the response aloud in the user's language (TTS)

### 2.3 Technology Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | React 18 (JSX, Babel standalone) | Existing prototype |
| Voice Input | Web Speech API (SpeechRecognition) | Already integrated |
| Voice Output | Web Speech API (speechSynthesis) | Already integrated |
| AI Model | Claude (claude-haiku-4-5) | Fast responses, low cost, strong multilingual understanding |
| Proxy Server | Node.js + Express | Lightweight, easy to run locally |
| API Client | node-fetch or @anthropic-ai/sdk | Calls Anthropic API |
| Config | dotenv (.env file) | Keeps API key out of code |

---

## 3. Prerequisites

Before starting, ensure the following are installed and ready:

### 3.1 Software Requirements

| Requirement | Version | How to Check | Install Link |
|---|---|---|---|
| Node.js | v18+ | `node --version` | https://nodejs.org |
| npm | v9+ | `npm --version` | Comes with Node.js |
| Chrome browser | Latest | — | For Web Speech API support |
| Code editor | VS Code recommended | — | https://code.visualstudio.com |

### 3.2 Anthropic API Key

1. Go to https://console.anthropic.com
2. Sign up or log in
3. Navigate to **API Keys** → **Create Key**
4. Copy the key — it starts with `sk-ant-...`
5. Keep it safe — you will add it to `.env` in Step 5

> **⚠️ Important:** Never paste your API key directly into any JavaScript file. Always use `.env`.

### 3.3 Existing Prototype Files

Confirm these files exist before starting:

```
ai-product-manager/
├── ArthaAI-Financial-Advisor/
│   ├── arthaai-demo.html          ← standalone browser demo
│   └── (other project files)
└── arthaai-prototype.jsx          ← main React prototype
```

---

## 4. Project Structure After Integration

After completing all steps, your folder structure will look like this:

```
ArthaAI-Financial-Advisor/
├── arthaai-demo.html              ← existing frontend (unchanged)
├── server/
│   ├── index.js                   ← NEW: Node.js proxy server
│   └── package.json               ← NEW: server dependencies
├── .env                           ← NEW: API key (never commit this)
├── .gitignore                     ← UPDATED: add .env
└── docs/
    └── claude-api-integration.md  ← this document
```

---

## 5. Step-by-Step Integration Guide

---

### STEP 1 — Create the Server Folder

Open your terminal and navigate to the `ArthaAI-Financial-Advisor` folder:

```bash
cd "G:\My Drive\BitSom 2026\project-root\ai-product-manager\ArthaAI-Financial-Advisor"
mkdir server
cd server
npm init -y
```

This creates a `package.json` inside the `server/` folder.

---

### STEP 2 — Install Dependencies

Inside the `server/` folder, install the required packages:

```bash
npm install express cors dotenv @anthropic-ai/sdk
```

| Package | Purpose |
|---|---|
| `express` | HTTP server framework |
| `cors` | Allows the browser (localhost:5500) to call the server (localhost:3001) |
| `dotenv` | Loads the API key from `.env` file |
| `@anthropic-ai/sdk` | Official Anthropic SDK for calling Claude |

---

### STEP 3 — Create the .env File

In the `ArthaAI-Financial-Advisor/` root folder (NOT inside `server/`), create a file named `.env`:

```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
PORT=3001
```

> **Replace** `sk-ant-your-actual-key-here` with your real key from Step 3.2.

---

### STEP 4 — Update .gitignore

Add `.env` to `.gitignore` so the API key is never pushed to GitHub:

```
# API Keys — never commit
.env
.env.local

# Dependencies
node_modules/
server/node_modules/
```

---

### STEP 5 — Create the Proxy Server

Create `server/index.js` with the following code:

```javascript
// server/index.js
// ArthaAI — Claude API Proxy Server
// Keeps API key server-side; receives requests from the browser prototype

require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3001;

// Allow requests from the browser prototype (Live Server runs on port 5500)
app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000']
}));
app.use(express.json());

// Initialize Claude client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// ─────────────────────────────────────────────
// System Prompt — ArthaAI Financial Advisor
// ─────────────────────────────────────────────
function buildSystemPrompt(lang, occupation, homeState) {
  return `You are ArthaAI, a friendly and trusted financial advisor for India's migrant workers.
You are speaking with a ${occupation || 'migrant worker'} from ${homeState || 'India'}.

YOUR ROLE:
You help with three key topics only:
1. Opening a bank account — guide them step-by-step to open a Jan Dhan or zero-balance account
2. Transferring money home — compare UPI, NEFT, and agent costs; recommend the cheapest option
3. Government schemes — explain PMJAY, PM Jan Dhan, e-Shram, ESI, PF eligibility in simple terms

LANGUAGE:
- Always respond in the SAME language the user asked in
- The user's preferred language is: ${lang || 'Hindi'}
- Use simple words. No financial jargon. No English terms unless unavoidable.
- If you use an English term, immediately explain it in their language.

TONE:
- Speak like a trusted friend, not a bank officer
- Be warm, encouraging, and patient
- Never make the user feel uneducated or embarrassed
- Always end with one simple next step they can take today

BOUNDARIES:
- Do NOT give advice on loans, credit cards, or investments
- Do NOT recommend specific banks by name (say "your nearest nationalized bank")
- Do NOT ask for personal financial details (account numbers, passwords, OTPs)
- If asked something outside your scope, gently redirect: "I can best help you with sending money, opening an account, or government schemes."

FORMAT:
- Keep responses under 100 words
- Use numbered steps when explaining a process
- Use ₹ for amounts, not "rupees" or "Rs"`;
}

// ─────────────────────────────────────────────
// POST /api/chat — Main AI endpoint
// ─────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, lang, occupation, homeState } = req.body;

  // Validate input
  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',   // Fast + low cost for voice use case
      max_tokens: 300,                        // ~100 words max — keeps voice response short
      system: buildSystemPrompt(lang, occupation, homeState),
      messages: [
        {
          role: 'user',
          content: message
        }
      ]
    });

    const reply = response.content[0].text;

    res.json({
      reply,
      model: response.model,
      usage: response.usage   // input/output tokens — useful for cost tracking
    });

  } catch (error) {
    console.error('Claude API error:', error.message);

    // Fallback response if Claude is unavailable
    const fallbackReplies = {
      hi: 'माफ़ करें, अभी मैं जवाब नहीं दे पा रहा। कृपया कुछ देर बाद फिर कोशिश करें।',
      en: 'Sorry, I am unable to respond right now. Please try again in a moment.',
      bn: 'দুঃখিত, এখন উত্তর দিতে পারছি না। একটু পরে আবার চেষ্টা করুন।',
      ta: 'மன்னிக்கவும், இப்போது பதில் சொல்ல முடியவில்லை. சற்று நேரம் கழித்து முயற்சிக்கவும்।',
      te: 'క్షమించండి, ఇప్పుడు సమాధానం ఇవ్వలేకపోతున్నాను. కొంచెం సేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.',
    };

    const fallback = fallbackReplies[lang] || fallbackReplies['en'];
    res.status(503).json({ reply: fallback, error: 'Claude API unavailable' });
  }
});

// ─────────────────────────────────────────────
// GET /health — Check server is running
// ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'ArthaAI proxy server is running' });
});

app.listen(PORT, () => {
  console.log(`✅ ArthaAI proxy server running on http://localhost:${PORT}`);
  console.log(`   Claude model: claude-haiku-4-5`);
  console.log(`   API key loaded: ${process.env.ANTHROPIC_API_KEY ? 'YES' : 'NO ⚠️'}`);
});
```

---

### STEP 6 — Update the Prototype Frontend

Open `arthaai-prototype.jsx` and find the `VoiceSheet` component. Locate this block inside `startListening()`:

```javascript
// BEFORE — hardcoded response (remove this)
const reply = `I heard: "${final}". I can help with that.`;
setResponse(reply);
speakText(reply, lang);
```

Replace it with this Claude API call:

```javascript
// AFTER — live Claude API response
setResponse('⏳ Thinking...');

try {
  const res = await fetch('http://localhost:3001/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: final,          // the user's voice query (transcribed text)
      lang: lang,              // user's selected language code (e.g. 'hi', 'ta')
      occupation: 'migrant worker',   // future: pass from user profile
      homeState: 'Bihar'              // future: pass from user profile
    })
  });

  const data = await res.json();
  const reply = data.reply || 'Sorry, could not get a response.';

  setResponse(reply);
  speakText(reply, lang);

} catch (err) {
  const errorMsg = 'Network error. Please check your connection.';
  setResponse(errorMsg);
  speakText(errorMsg, lang);
}
```

> **Note:** The `fetch` call is `async` — make sure `startListening`'s recognition result handler is also marked `async`:
> ```javascript
> recognition.onresult = async (e) => { ... }
> ```

---

### STEP 7 — Start the Server

Open a terminal in the `server/` folder and run:

```bash
node index.js
```

You should see:

```
✅ ArthaAI proxy server running on http://localhost:3001
   Claude model: claude-haiku-4-5
   API key loaded: YES
```

If you see `API key loaded: NO ⚠️` — check your `.env` file path and contents.

---

### STEP 8 — Open the Prototype

Open `arthaai-demo.html` in Chrome using VS Code's Live Server (or any local server on port 5500).

- Select a language (e.g. Hindi)
- Complete the sign-up flow
- Navigate to **VoiceSheet** (mic button on Home screen)
- Tap the mic and ask: **"Bank account kaise kholein?"**
- You should see Claude's response appear in the green bubble AND hear it spoken aloud

---

## 6. System Prompt Design

The system prompt is the most important part of the integration — it defines how Claude behaves for our users.

### 6.1 Design Principles

| Principle | Implementation |
|---|---|
| Language-aware | `lang` parameter passed at runtime; Claude instructed to respond in same language as user |
| Persona-aware | `occupation` and `homeState` passed so Claude contextualizes advice |
| Scoped | Claude restricted to 3 topics only — no loans, no investments, no general chat |
| Simple language | Explicit instruction: no jargon, explain English terms immediately |
| Safe | Explicitly prohibited from asking for OTPs, passwords, or account numbers |
| Short | `max_tokens: 300` + instruction to keep responses under 100 words — critical for voice UX |

### 6.2 Sample Prompts and Expected Responses

**Query:** "Bank account kaise kholein?" (Hindi — How do I open a bank account?)

**Expected Claude response:**
> Jan Dhan account खोलना बहुत आसान है। नजदीकी सरकारी बैंक जाएं और ये documents लाएं: Aadhaar card, एक passport photo। बैंक में कहें "Jan Dhan account खोलना है" — यह बिल्कुल मुफ़्त है, कोई minimum balance नहीं। आज ही अपने नजदीकी बैंक जाएं।

---

**Query:** "Ghar paise kaise bhejein?" (Hindi — How do I send money home?)

**Expected Claude response:**
> UPI सबसे सस्ता तरीका है — PhonePe या Google Pay से भेजें, कोई charge नहीं। Agent से भेजने पर 3-8% fee लगती है, यानी ₹1000 भेजने पर ₹80 तक कट सकते हैं। अगर UPI नहीं है, तो बैंक NEFT से भेजें — ₹2-5 ही लगते हैं। आज UPI app download करें।

---

**Query:** "Mujhe kaunsi sarkari yojana milegi?" (Hindi — What govt scheme can I get?)

**Expected Claude response:**
> आपको ये schemes मिल सकती हैं: 1) PM Jan Dhan — free bank account + ₹2 lakh insurance 2) e-Shram — construction workers के लिए ₹2 lakh accident cover 3) PMJAY — ₹5 lakh तक मुफ्त इलाज। Registration के लिए Aadhaar और mobile number लाएं। नजदीकी CSC center या bank जाएं।

### 6.3 Future Improvements to System Prompt

| Enhancement | When to Add | Benefit |
|---|---|---|
| Pass actual `occupation` from user profile | Sprint 2 | Persona-specific advice (e.g., ESI for factory workers) |
| Pass `homeState` from user profile | Sprint 2 | State-specific scheme eligibility |
| Add conversation history | Sprint 3 | Multi-turn Q&A ("tell me more about step 2") |
| Sarvam AI for Indic STT/TTS | Sprint 3 | Better accuracy for Tamil, Telugu, Odia |

---

## 7. Cost Analysis

### 7.1 Claude Haiku Pricing (as of 2026)

| Item | Rate |
|---|---|
| Input tokens | $0.25 per million tokens |
| Output tokens | $1.25 per million tokens |
| Avg. system prompt | ~350 tokens per call |
| Avg. user query | ~20 tokens per call |
| Avg. Claude response | ~120 tokens per call |
| **Cost per voice query** | **~$0.0002 (~₹0.017)** |

### 7.2 Monthly Cost Projection

| MAU | Queries/user/month | Total Queries | Monthly API Cost |
|---|---|---|---|
| 1,000 (pilot) | 20 | 20,000 | ~₹340 |
| 10,000 | 20 | 200,000 | ~₹3,400 |
| 1,00,000 | 20 | 20,00,000 | ~₹34,000 |

> Claude Haiku is chosen specifically because it is ~10x cheaper than Claude Sonnet while still delivering high-quality responses for the structured, scoped financial Q&A we need.

---

## 8. Error Handling & Fallbacks

| Scenario | Handling |
|---|---|
| Claude API down | Return language-specific fallback message (hardcoded in server) |
| Network error (no internet on user's phone) | Browser `catch` block shows "Network error. Check your connection." |
| API key invalid | Server logs error; user sees fallback message |
| Empty voice input | Guard clause in frontend; mic prompt shown again |
| Claude response too long | `max_tokens: 300` caps response; TTS reads what's returned |
| Unsupported language for TTS | Web Speech API falls back to `en-IN` voice |

---

## 9. Security Checklist

- [x] API key stored in `.env` — never in JavaScript files
- [x] `.env` added to `.gitignore` — will not be pushed to GitHub
- [x] CORS restricted to localhost only — server rejects requests from other origins
- [x] `max_tokens` capped — prevents runaway API costs
- [x] System prompt explicitly prohibits asking for OTPs, passwords, account numbers
- [x] No user data stored on server — each request is stateless
- [ ] Rate limiting per user (add in production — e.g., 20 queries/day per device)
- [ ] Input sanitization for production (strip HTML/script injection from user query)

---

## 10. Testing Checklist

Run through this checklist before the demo:

### 10.1 Server Tests

```bash
# Test 1: Server health check
curl http://localhost:3001/health
# Expected: {"status":"ok","message":"ArthaAI proxy server is running"}

# Test 2: Claude API call (Hindi — bank account)
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Bank account kaise kholein?","lang":"hi","occupation":"security guard","homeState":"Assam"}'
# Expected: JSON with "reply" field containing Hindi guidance

# Test 3: Claude API call (Tamil — money transfer)
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Paise ghar kaise bhejein?","lang":"ta","occupation":"factory worker","homeState":"Tamil Nadu"}'
# Expected: JSON with "reply" field containing Tamil guidance

# Test 4: Fallback test (stop server, check browser response)
# Stop server → open prototype → ask a question
# Expected: "Network error. Please check your connection."
```

### 10.2 Prototype UI Tests

| Test | Steps | Expected Result |
|---|---|---|
| Voice query in Hindi | Select Hindi → tap mic → say "Bank account kaise kholein?" | Claude response appears in green bubble + spoken aloud in Hindi |
| Voice query in Tamil | Select Tamil → tap mic → say a question in Tamil | Response in Tamil, spoken in Tamil |
| Text visible + voice | Ask any question | Both text bubble AND voice output should trigger simultaneously |
| Loading state | Ask a question | "⏳ Thinking..." shown while Claude responds |
| Out-of-scope query | Say "Tell me a joke" | Claude redirects: "I can best help you with sending money, opening an account, or government schemes." |

---

## 11. Demo Script (Capstone Presentation)

Use this script to demonstrate the full voice AI flow during the presentation:

**Setup before demo:**
1. Start the proxy server: `node server/index.js`
2. Open `arthaai-demo.html` in Chrome via Live Server
3. Have Chrome's microphone permission enabled

---

**Demo Flow — 3 minutes:**

**[0:00]** Open app → select **Hindi** → complete sign-up (30 seconds)

**[0:30]** Navigate to VoiceSheet (mic button)
> *"Now I'll show you how Dhiru — a security guard from Assam — gets financial advice in Hindi"*

**[0:45]** Tap mic → speak: **"Bank account kaise kholein?"**
> Wait for response → point out: text appears in bubble AND Claude speaks the answer in Hindi

**[1:15]** Ask second question: **"Ghar paise kaise saste mein bhejein?"**
> Point out: Claude compares UPI vs agent fees — this is the aha moment (saving ₹80-150)

**[1:45]** Switch language to **Tamil** → ask: **"Government scheme ke baare mein batao"**
> Point out: same AI, different language — Claude responds in Tamil

**[2:15]** Summarize:
> *"This replaces the informal agent who used to charge ₹50-150 for the same guidance. ArthaAI gives it free, in their language, 24/7."*

---

## 12. File Summary

| File | Location | Purpose |
|---|---|---|
| `server/index.js` | `ArthaAI-Financial-Advisor/server/` | Node.js proxy server — handles Claude API calls |
| `server/package.json` | `ArthaAI-Financial-Advisor/server/` | Server dependencies |
| `.env` | `ArthaAI-Financial-Advisor/` | API key (never commit) |
| `.gitignore` | `ArthaAI-Financial-Advisor/` | Excludes .env from git |
| `arthaai-prototype.jsx` | `ai-product-manager/` | Frontend — VoiceSheet updated with fetch call |
| `arthaai-demo.html` | `ArthaAI-Financial-Advisor/` | Standalone browser demo |

---

## 13. Next Steps After This Integration

| Priority | Task | Sprint |
|---|---|---|
| HIGH | Replace Web Speech API with Sarvam AI STT/TTS for Indic language accuracy | Sprint 2 |
| HIGH | Pass actual user `occupation` and `homeState` from profile to system prompt | Sprint 2 |
| MED | Add conversation history (multi-turn Q&A) | Sprint 3 |
| MED | Add Scam Alert feature (F07 from PRD) | Sprint 3 |
| MED | Rate limiting — max 20 queries/day per device | Sprint 3 |
| LOW | Savings Goal screen (F05) | Sprint 4 |
| LOW | Transaction confirmation UX (F09) | Sprint 4 |

---

*ArthaAI Claude API Integration Document v1.0 | ARTHANEERS | BITS Masai | 2026-07-12*
