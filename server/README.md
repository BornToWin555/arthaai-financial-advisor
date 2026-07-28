# ArthaAI — Claude API Proxy Server

Keeps the Anthropic API key server-side. The prototype (`prototype/artha-ai-prototype_3.html`) posts to this server which forwards to Claude.

## Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env — paste your ANTHROPIC_API_KEY
node index.js
```

Server starts on `http://localhost:3001`

## Endpoint

```
POST /api/chat
Content-Type: application/json

{
  "message":    "How do I open a Jan Dhan account?",
  "lang":       "hi",
  "occupation": "daily_wage",
  "homeState":  "Bihar"
}
```

Response:
```json
{ "reply": "Jan Dhan account kholne ke liye..." }
```

## CORS Fix (required for file:// access)

Replace the `cors()` call in `index.js` with:

```javascript
app.use(cors({
  origin: function(origin, callback) {
    if (!origin || origin === 'null' || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS blocked'));
    }
  }
}));
```

## Notes for Evaluators

- `.env` is gitignored — you must create it from `.env.example`
- The server strips markdown (`**`, `*`, `#`) and emoji from Claude responses before sending to the client, so TTS reads clean text
- Model: `claude-haiku-4-5-20251001` (fast, cost-effective for voice Q&A)
