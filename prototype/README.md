# ArthaAI — MVP Prototype

**File:** `artha-ai-prototype_3.html`
**Type:** Single-file vanilla HTML/CSS/JS
**Status:** MVP — fully deployed at https://bit.ly/arthaai-demo

---

## How to Open

### Quickest (voice + UI only, no AI)
Open `artha-ai-prototype_3.html` directly in Chrome. Voice input and all UI interactions work. AI chatbot responses require the server.

### Full experience (AI enabled)
```bash
# Start the backend first
cd ../server
npm install && node index.js

# Then open the prototype in Chrome
# Either open the file directly, or serve via HTTP:
npx serve .
# → http://localhost:3000/artha-ai-prototype_3.html
```

> Use Chrome — Firefox and Safari have limited Web Speech API support.

---

## Screens (S0–S12)

| Screen | ID | Description |
|--------|----|-------------|
| Splash / Hero | `splash` | ArthaAI SVG logo + 12-language brand-name flash (~148ms each) → fades to language select |
| Trial Offer | `trial` | Post-OTP welcome screen — "30 Days Free / ₹19/month" in user's selected language |
| Language Selection | `language` | Pick from 13 Indian languages |
| Sign Up | `signup` | Name (voice), phone, gender, occupation, state |
| OTP Verify | `otp` | Demo OTP — enter any 6 digits |
| Home | `home` | Dashboard with greeting and quick actions |
| AI Advisor | `advisor` | Chat + voice interface powered by Claude |
| Remittance | `remittance` | Compare UPI / IMPS / agent transfer costs |
| Learn | `learn` | Banking basics, schemes, tips |
| Scam Checker | `scam` | Paste a message — AI detects if it's a scam |
| Schemes | `schemes` | Government scheme eligibility checker |
| Profile | `profile` | User info and settings |
| Nearby | `nearby` | Find nearest bank / ATM / post office |

---

## Key Features

**Voice Input**
- Mic button on every text field
- Language-aware: uses the same language the user selected at sign-in
- Name field uses script validation — rejects names typed in wrong script

**AI Chatbot (Advisor screen)**
- Sends message + user context (language, occupation, home state) to backend
- Response streamed back and read aloud via TTS
- Falls back gracefully if server is unavailable

**13 Languages**
`en` `hi` `ta` `te` `bn` `mr` `gu` `kn` `ml` `ur` `pa` `or` `as`

**TTS (Text-to-Speech)**
- Gender-aware voice selection (user sets gender at signup)
- Language-matched voice from system voices
- Strips markdown and emoji before speaking

---

## Known MVP Gaps

| Gap | Notes |
|-----|-------|
| OTP is demo-only | Any 6-digit code passes; no real SMS sent |
| STT fallback | If browser lacks SpeechRecognition, mic button shows error toast |
| No conversation history | Each AI message is stateless |
| Nearby uses demo data | Returns hardcoded addresses for 6 major cities; other cities show a prompt |
| No rate limiting | Heavy use could exhaust API quota |

---

## Technical Notes

- `PROXY_URL` points to `https://arthaai-server.onrender.com/api/chat`
- Navigation via `goTo(screenName)` — toggles `.active` CSS class
- i18n via `t(key)` — all UI strings in `STRINGS` object at top of file
- State held in `state{}` object — language, user, gender
- `clearSignupForm()` called on every visit to signup to prevent stale fields
- Every `/api/chat` call sends `{ message, lang, occupation, homeState }` — the server uses `lang` to build a language-specific system prompt enforcing response language
- The server `locationRequest` regex is intentionally narrow: only explicit location signals (शाखा, nearest, address, city names) trigger the location path — generic financial terms like "बैंकिंग" do not
- **Splash:** `runSplashFlash()` IIFE in `init()` cycles 12 language entries from an inline array at ~148ms each, then fades to `screen-language`. `"splash"` is not in `NAV_SCREENS` so bottom nav stays hidden
- **Trial screen:** `TRIAL_STRINGS` is a standalone JS object (independent of `STRINGS`) with all 13 languages. `renderTrialScreen()` populates the DOM from `TRIAL_STRINGS[state.lang]`. Urdu sets `direction:rtl` on the wrapper. Both CTA buttons call `goTo("home")`. `"trial"` is not in `NAV_SCREENS`

---

## Changelog

| Date | Version | Change |
|------|---------|--------|
| 2026-08-05 | v3 | Full i18n for all 13 languages: scheme/savings card names, tap-to-ask, chatbot title/subtitle/greeting, context chips |
| 2026-08-05 | v3.1 | Fix: AI chatbot now responds in selected language — tightened server locationRequest regex; added all 13 languages to location reply functions |
| 2026-08-05 | v3.2 | Splash redesign — real ArthaAI SVG logo (silver A + green ₹ disc + bar chart), 12-language brand-name flash, `--lime-ink` background |
| 2026-08-05 | v3.3 | Trial screen — new `screen-trial` (post-OTP), 30-day free trial offer in all 13 languages via `TRIAL_STRINGS`, ₹19/month after trial |
