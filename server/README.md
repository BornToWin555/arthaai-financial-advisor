# ArthaAI — Backend Proxy Server

Node.js/Express server that keeps the Anthropic API key server-side. The prototype posts user messages here; this server adds the system prompt, calls Claude, strips markdown/emoji from the response, and returns clean text for TTS.

---

## Deployed Instance

| Item | Value |
|------|-------|
| **Production URL** | https://arthaai-server.onrender.com |
| **Health Check** | https://arthaai-server.onrender.com/health |
| **Platform** | Render.com (free tier) |
| **Auto-deploys** | Yes — on every push to `main` |

> Free tier spins down after 15 min inactivity. First request after idle takes 30–50 seconds. Subsequent requests are instant.

---

## Local Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and add your key:
```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
```

Start:
```bash
node index.js
# ✅ ArthaAI server running on http://localhost:3001
# API key loaded: YES ✓
```

---

## API Reference

### POST /api/chat

Send a user message, get an AI response in the same language.

**Request:**
```json
{
  "message":    "Jan Dhan account kaise kholein?",
  "lang":       "hi",
  "occupation": "daily_wage",
  "homeState":  "Bihar"
}
```

**Response:**
```json
{
  "reply": "जन धन खाता खोलने के लिए नजदीकी बैंक जाएं..."
}
```

**Supported `lang` codes:**

| Code | Language | Code | Language |
|------|----------|------|----------|
| `en` | English  | `kn` | Kannada  |
| `hi` | Hindi    | `ml` | Malayalam |
| `ta` | Tamil    | `ur` | Urdu     |
| `te` | Telugu   | `pa` | Punjabi  |
| `bn` | Bengali  | `or` | Odia     |
| `mr` | Marathi  | `as` | Assamese |
| `gu` | Gujarati |      |          |

### GET /health

Returns server status.
```json
{ "status": "ok", "message": "ArthaAI proxy server is running" }
```

---

## Files

| File | Purpose |
|------|---------|
| `index.js` | Express server — CORS, system prompt builder, `/api/chat`, `/health` |
| `package.json` | Dependencies: express, cors, dotenv, @anthropic-ai/sdk |
| `.env.example` | Template — copy to `.env` and fill in your API key |
| `.env` | **Gitignored** — never committed |

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key (`sk-ant-...`) |
| `PORT` | No | Server port. Defaults to `3001` locally, auto-set by Render in production |

---

## Deploying to Render

See [../docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md) for the full step-by-step guide.

**Quick summary:**
1. New Web Service → connect `BornToWin555/arthaai-financial-advisor`
2. Root Directory: `server`
3. Build: `npm install` | Start: `node index.js`
4. Add env var: `ANTHROPIC_API_KEY`
5. Deploy

---

## Key Design Decisions

**Why a proxy server?**
The Anthropic API key must never be in frontend JavaScript (it would be visible to anyone who views source). The server acts as a secure middleman.

**Language enforcement**
The system prompt prepends a strict language rule for non-English languages: `⚠️ CRITICAL LANGUAGE RULE — You MUST write your ENTIRE response in [Language].` This prevents Claude from code-switching mid-response.

The `locationRequest` regex that decides whether to serve a demo address instead of calling Claude is intentionally narrow. Terms like `बैंक` (bank) were removed because they are substrings of common financial words like `बैंकिंग` (net banking), causing false-positive location triggers. Only explicit location signals remain: `शाखा` (branch), `nearest`, `address`, `निकट`, city names, etc. When a location IS detected, all reply functions (`buildDemoLocationReply`, `buildLocationFallback`, `formatNearbyReply`) support all 13 languages so the response is never in English by default.

**Response cleaning**
Before returning to the client, the server strips `**bold**`, `*italic*`, `# headers`, newlines, and emoji so the Web Speech API TTS reads clean, natural sentences.

**Model choice**
`claude-haiku-4-5-20251001` — fastest response time (~1s), lowest cost, sufficient quality for short financial Q&A.

---

## Changelog

| Date | Commit | Change |
|------|--------|--------|
| 2026-08-05 | `de9c292` | Initial server deploy — proxy, language system prompt, location handler |
| 2026-08-05 | `f56cb77` | Fix chatbot language response — narrow locationRequest regex, add all 13 languages to location reply functions |
