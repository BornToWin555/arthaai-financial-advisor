# ArthaAI Prototypes

## Main Submission — artha-ai-prototype_3.html

**This is the primary prototype for assessment.**

- Full 6-screen interactive app (dark theme, Sora font)
- Real Claude AI integration via Node proxy (`server/`)
- Web Speech API — voice input + gender-aware TTS output
- 12 Indian languages with BCP-47 voice codes
- Per-field voice input on signup (name + phone validation)
- AI-powered scam message detector
- Remittance cost comparison, wage tracker, scheme finder

**Requirements to run:**
1. Start the proxy server → `cd ../server && node index.js`
2. Open in Chrome (best via `npx serve .` → http://localhost:3000)

---

## Reference — arthaai-demo.html

Earlier React/Babel prototype (v1). Runs standalone with no server.
Included for reference to show progression from v1 → v3.

---

## How to run locally (no install)

```bash
# Serve this folder via HTTP (avoids mic permission re-prompts)
npx serve .

# Then open:
# http://localhost:3000/artha-ai-prototype_3.html
```
