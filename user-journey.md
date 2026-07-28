# ArthaAI — User Journey
> Status: Draft | Last updated: 2026-07-12 | Refinement pending

---

## User Journey Stages (from PRD)

| # | Journey Stage | User Goal | User Actions | Emotional State | Pain Points | How ArthaAI Helps |
|---|---|---|---|---|---|---|
| 1 | Discovery & Awareness | Learn about a financial tool | Hears about ArthaAI from peers/community | Curious but skeptical ("Is this safe?") | Previous exploitation by agents | First financial app designed for informal workers |
| 2 | Onboarding & Trust Building | Set up account without friction | Opens app, selects language, signs up by voice | Nervous about making mistakes | Low digital literacy; fear of errors | Voice-first interface removes literacy barrier |
| 3 | First Core Interaction | Get immediate, practical help | Uses voice to ask "How do I send money home?" | Amazed ("I saved ₹150!") | Losing 3–8% of earnings to remittance fees | Real-time remittance cost comparison |
| 4 | Ongoing Engagement & Habit Building | Build financial confidence | Checks wage tracker weekly, revisits schemes | Confident ("I don't need an agent") | No trusted source of financial guidance | Weekly wage verification + AI Q&A |

---

## Prototype Coverage vs UJ (Gap Analysis)

### Stage 1 — Discovery & Awareness
- **Status:** ✅ Partially covered (pre-app stage)
- Welcome screen value prop: "Free financial guidance. No bank account needed."
- "Why is ArthaAI Safe?" trust modal covers skepticism
- Word-of-mouth / referral flow not in prototype (out of scope for demo)

### Stage 2 — Onboarding & Trust Building
- **Status:** ✅ Fully covered
- Language Select → Welcome → Signup (Step 1 of 2) → OTP (Step 2 of 2)
- Voice signup button on form
- Trust shield modal with safety guarantees
- 12 Indian languages supported

### Stage 3 — First Core Interaction ⚠️ CRITICAL GAP
- **Status:** ⚠️ Half covered — biggest demo gap
- Remittance Comparator exists in Tools screen ✅
- Voice mic (VoiceSheet) exists and captures speech ✅
- **GAP: AI response is hardcoded** — Claude API integration needed to make the "aha moment" real
- This is where LLM integration (Claude API) will bring Stage 3 to life

### Stage 4 — Ongoing Engagement & Habit Building
- **Status:** ⚠️ Partially covered
- Wage Tracker exists in Tools screen ✅
- Government Scheme Finder exists ✅
- **GAP: No return-visit hook, no weekly reminders, no notification system**
- Lower priority for demo; can be addressed in next sprint

---

## Priority for Next Steps

1. **[HIGH]** Claude API integration → fixes Stage 3 aha moment → makes full UJ demoable
2. **[MED]** Return-visit hook (notification / reminder) → Stage 4 completeness
3. **[LOW]** Referral / discovery flow → Stage 1 completeness

---

## Notes
- Format and refine further after PRD review
- AI voice Q&A (Stage 3) is the demo-critical path
- All 4 stages traceable to prototype screens once Claude API is integrated
