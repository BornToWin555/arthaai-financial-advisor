# Voice API Setup — ARTHA AI Prototype

**File:** `ARTHA-AI-Prototype-voice.html`  
**Requires:** Node proxy server at `http://localhost:3001`

---

## What's integrated

| Feature | How it works |
|---------|-------------|
| All 6 mic FABs | Tap → Web Speech API listens → opens AI panel → calls Claude |
| AI panel mic button | Listens and sends query to Claude |
| AI panel text input | Type → Enter or ➤ → calls Claude |
| Voice-explain buttons | TTS reads accordion content aloud (gender-aware voice) |
| Scam checker | Sends message text to Claude API for real fraud analysis |
| Profile voice mode | Guided voice collection of name, occupation, home state |

---

## ⚠️ CORS Fix (Required)

When you open the HTML file directly (`file://`), Chrome sends `Origin: null`. If your server only allows `http://localhost:PORT`, it rejects the request — that's the "Server not reachable" error.

**Fix in `C:\ArthaAI-server\index.js`** — find the `cors()` call and replace it:

```javascript
// ❌ Old — rejects file:// origin
app.use(cors({ origin: 'http://localhost:3000' }));

// ✅ New — allow file:// and all localhost origins
app.use(cors({
  origin: function(origin, callback) {
    // allow requests with no origin (file://, Postman, curl) and localhost
    if (!origin || origin === 'null' || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));
```

After editing, restart the server: `Ctrl+C` then `node index.js`.

---

## Quick Start

### 1. Start the server

```bash
cd C:\ArthaAI-server
node index.js
```

You should see:
```
ARTHA AI server running on port 3001
```

### 2. Open the prototype

Open `ARTHA-AI-Prototype-voice.html` in Chrome or Edge (Firefox has limited Speech API support).

Check the **Dev Panel** on the right — the API status badge should show **✅ Server connected**.

### 3. Test voice

1. Tap any green mic FAB (bottom-right of any screen)
2. Speak a question: *"How do I open a Jan Dhan account?"*
3. The AI panel opens, shows your query, then Claude's real response
4. Response is also read aloud in your selected language voice

---

## Server requirements

File: `C:\ArthaAI-server\index.js`  
File: `C:\ArthaAI-server\.env` — must contain:
```
ANTHROPIC_API_KEY=sk-ant-...
```

The server accepts POST `/api/chat` with body:
```json
{
  "message": "user query",
  "lang": "hi",
  "occupation": "daily wage worker",
  "homeState": "Bihar"
}
```

Returns:
```json
{ "reply": "Claude's response (markdown and emoji stripped)" }
```

---

## Voice engine details

### Speech-to-Text (STT)
- API: `window.SpeechRecognition` / `window.webkitSpeechRecognition`
- Language: set from user's language selection (`lang` state)
- BCP-47 codes: en-IN, hi-IN, ta-IN, te-IN, bn-IN, etc.

### Text-to-Speech (TTS)
- API: `window.speechSynthesis`
- Gender-aware: selects male/female voice based on profile gender
- Strips all markdown (`**`, `*`, `#`) and emoji before speaking
- Rate: 0.9x (slightly slower for clarity)

### Claude API call
```javascript
fetch('http://localhost:3001/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message,
    lang: state.lang,
    occupation: state.occupation || 'migrant worker',
    homeState: state.homeState || 'India'
  })
})
```

---

## Differences from Yazhini's original

| Original (`ARTHA-AI-Prototype.html`) | Voice version (`ARTHA-AI-Prototype-voice.html`) |
|--------------------------------------|--------------------------------------------------|
| Keyword-matching AI answers | Real Claude API responses |
| Generic TTS (no gender) | Gender-aware TTS voice selection |
| Scam checker: keyword list | Scam checker: Claude AI analysis |
| No API dependency | Requires Node proxy on port 3001 |
| Static suggestions | Dynamic Claude responses |

---

## File structure under `yazhini/`

```
yazhini/
├── ARTHA-AI-Prototype-voice.html   ← Voice-integrated prototype (this file)
├── voice-api-setup.md              ← This guide
├── service-blueprint-v1.html       ← Service blueprint (outcomes & behaviours)
└── files/
    ├── ARTHA-AI-Prototype.html     ← Yazhini's original (unchanged)
    └── service-blueprint-v1.html   ← Service blueprint copy
```

---

## Browser compatibility

| Browser | STT | TTS | Recommended |
|---------|-----|-----|-------------|
| Chrome (desktop/Android) | ✅ | ✅ | ✅ Best |
| Edge | ✅ | ✅ | ✅ |
| Safari (iOS) | ✅ | ✅ | ⚠️ May need HTTPS |
| Firefox | ❌ | ✅ | Text input only |

---

*Author: AI Product Manager — ArthaAI Capstone 2026*
