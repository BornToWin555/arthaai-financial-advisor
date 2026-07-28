# ArthaAI — Voice API Integration Prompt

**Purpose:** Prompt for integrating voice Q&A into ArthaAI Financial Advisor using free/low-cost APIs.

---

## Prompt

You are a voice integration specialist. I have a React prototype called ArthaAI — a financial advisor app for India's informal workers, supporting 12 Indian languages (English, Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Odia, Bhojpuri, Assamese, Meitei).

The prototype currently uses the browser's built-in Web Speech API (SpeechRecognition for STT, speechSynthesis for TTS) as a free demo implementation. I want to upgrade to a production-grade voice API.

### Current Implementation (Web Speech API)
- Speech-to-Text: `window.SpeechRecognition` / `window.webkitSpeechRecognition`
- Text-to-Speech: `window.speechSynthesis.speak(utterance)`
- Locale mapping: `{ en: "en-IN", hi: "hi-IN", mr: "mr-IN", bn: "bn-IN", ta: "ta-IN", te: "te-IN", kn: "kn-IN", ml: "ml-IN", or: "or-IN", bho: "hi-IN", as: "as-IN", mni: "mni-IN" }`
- Limitation: Chrome-only, no Indic language support beyond Hindi

### What I Need
1. **Production STT** for all 12 Indian languages — especially Indic scripts (Tamil, Telugu, Kannada, etc.)
2. **Production TTS** with natural Indic voice synthesis
3. **REST API** (not SDK-only) so I can call from a React frontend or a lightweight Node/Python backend
4. **Free tier or low cost** — this is an early-stage product for underserved users; cost sensitivity is high

### Evaluate These Options

| Provider | STT Indic Support | TTS Indic Support | Free Tier | Notes |
|---|---|---|---|---|
| **Sarvam AI** | ✅ All 10+ Indian languages | ✅ Natural Indic TTS | Limited free | Built for India, best Indic accuracy |
| **Google Cloud Speech-to-Text v2** | ✅ Good | ✅ via Wavenet | $300 free credit | Mature, reliable |
| **Azure Cognitive Services** | ✅ Good | ✅ Neural TTS | $0 first year (limited) | Enterprise-grade |
| **AssemblyAI** | Partial | ❌ | Free tier (limited) | Great accuracy, weak on Indic |
| **OpenAI Whisper (self-hosted)** | ✅ Decent | ❌ | Free (GPU needed) | No TTS; needs pairing |

### Integration Pattern to Implement

```javascript
// Replace speakText() with a backend proxy call
async function synthesizeSpeech(text, langCode) {
  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, lang: langCode })
  });
  const blob = await response.blob();
  const audio = new Audio(URL.createObjectURL(blob));
  audio.play();
}

// Replace SpeechRecognition with a recorded audio upload
async function transcribeAudio(audioBlob, langCode) {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  formData.append('lang', langCode);
  const response = await fetch('/api/stt', { method: 'POST', body: formData });
  const { transcript } = await response.json();
  return transcript;
}
```

### Backend Proxy (Node.js / Express — minimal example)

```javascript
// /api/tts — Sarvam AI TTS
app.post('/api/tts', async (req, res) => {
  const { text, lang } = req.body;
  const sarvamRes = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputs: [text], target_language_code: SARVAM_LANG_MAP[lang], speaker: 'meera', model: 'bulbul:v1' })
  });
  const data = await sarvamRes.json();
  const audioBuffer = Buffer.from(data.audios[0], 'base64');
  res.set('Content-Type', 'audio/wav').send(audioBuffer);
});

// /api/stt — Sarvam AI STT
app.post('/api/stt', upload.single('audio'), async (req, res) => {
  const formData = new FormData();
  formData.append('file', fs.createReadStream(req.file.path), 'audio.webm');
  formData.append('model', 'saarika:v2');
  formData.append('language_code', SARVAM_LANG_MAP[req.body.lang]);
  const sarvamRes = await fetch('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: { 'api-subscription-key': process.env.SARVAM_API_KEY },
    body: formData
  });
  const data = await sarvamRes.json();
  res.json({ transcript: data.transcript });
});
```

### Sarvam AI Language Codes

```javascript
const SARVAM_LANG_MAP = {
  en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN',
  ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  or: 'or-IN', bho: 'hi-IN', as: 'as-IN', mni: 'mni-IN'
};
```

### Recommendation

**Start with Sarvam AI** for demo/MVP:
- Best Indic language accuracy
- Purpose-built for India use cases
- Free API key: https://app.sarvam.ai
- Models: `saarika:v2` (STT) + `bulbul:v1` (TTS)

**Upgrade path:**
- Scale → Google Cloud Speech + Wavenet (more languages, higher reliability SLA)
- Enterprise → Azure Cognitive Services (compliance, Azure AD integration)

---

## Files to Modify

| File | Change |
|---|---|
| `arthaai-prototype.jsx` → `VoiceSheet` | Replace `SpeechRecognition` with `MediaRecorder` + `/api/stt` call |
| `arthaai-prototype.jsx` → `speakText()` | Replace `speechSynthesis` with `/api/tts` fetch + `Audio()` playback |
| New: `server/index.js` | Express proxy for Sarvam AI STT + TTS |
| New: `.env` | `SARVAM_API_KEY=your_key_here` |

---

*Generated: 2026-07-06 | ArthaAI Financial Advisor | AI Product Manager workspace*
