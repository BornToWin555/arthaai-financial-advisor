# ArthaAI — Product KPIs
> Status: Draft | Last updated: 2026-07-12 | Author: AI Product Manager

---

## KPI Summary

| # | KPI | Baseline | Target | UJ Stage | Measurement Method |
|---|-----|----------|--------|----------|--------------------|
| 1 | Onboarding completion rate | — | ≥ 70% (3 months) | Stage 2 — Onboarding | % of users who reach Home screen after starting app |
| 2 | Voice query resolution rate | 0% (hardcoded today) | ≥ 60% (post-API launch) | Stage 3 — First Core Interaction | % of voice sessions where user does NOT re-ask the same query |
| 3 | 7-day retention rate | — | ≥ 35% D7 | Stage 4 — Ongoing Engagement | % of users who return within 7 days of first session |
| 4 | Avg. remittance savings per user | ₹0 (no comparisons made) | ≥ ₹100 avg. per transaction | Stage 3 — First Core Interaction | Avg. ₹ saved vs. typical agent rate (3–8% fee) |
| 5 | Weekly active feature usage | — | ≥ 40% WAU/MAU | Stage 4 — Ongoing Engagement | % of MAU using Voice Q&A, Wage Tracker, or Scheme Finder in a given week |

---

## KPI Details

### KPI 1 — Onboarding Completion Rate
- **Definition:** % of users who complete the full onboarding flow (Language → Signup → OTP → Home)
- **Why it matters:** Measures how well the voice-first UX removes barriers for low-literacy users — the core design promise of ArthaAI
- **Target:** ≥ 70% within 3 months of launch
- **Measurement:** Analytics funnel tracking each screen transition; drop-off point logged per step

---

### KPI 2 — Voice Query Resolution Rate
- **Definition:** % of voice sessions where the user receives an AI response and does NOT immediately re-ask the same query (proxy for "the answer was useful")
- **Why it matters:** This is the aha-moment metric — directly tied to Claude API integration (Stage 3 gap). A hardcoded reply scores 0%; a real LLM response should score ≥ 60%
- **Target:** ≥ 60% post-API launch
- **Measurement:** Session logging — flag sessions where the same or semantically similar query is repeated within 60 seconds

---

### KPI 3 — 7-Day Retention Rate
- **Definition:** % of users who return to the app within 7 days of their first session
- **Why it matters:** Habit formation is critical for this persona — trust is built through repeated, reliable interactions, not a single use
- **Target:** ≥ 35% D7 retention
- **Measurement:** Cohort analysis by first-session date; D7 return event tracked server-side

---

### KPI 4 — Avg. Remittance Savings Per User
- **Definition:** Average ₹ saved per user per remittance transaction by choosing the lowest-fee corridor surfaced by ArthaAI vs. the typical agent rate (3–8% of send amount)
- **Why it matters:** The single strongest proof of product value for this persona — directly addresses "I saved ₹150!" aha moment in UJ Stage 3
- **Target:** ≥ ₹100 avg. savings per transaction
- **Measurement:** (Typical agent fee % − ArthaAI recommended fee %) × avg. send amount per user

---

### KPI 5 — Weekly Active Feature Usage (WAU/MAU)
- **Definition:** % of monthly active users who use at least one core feature (Voice Q&A, Wage Tracker, or Scheme Finder) in a given week
- **Why it matters:** Breadth of engagement signals users are building financial confidence across multiple tools, not just experimenting with one
- **Target:** ≥ 40% WAU/MAU ratio
- **Measurement:** Feature-level event tracking; weekly active = at least 1 core feature event in the 7-day window

---

## Notes
- Baselines marked "—" will be established during closed beta / early access
- KPI 2 (Voice Query Resolution) is currently unmeasurable — unblocked by Claude API integration
- Review all targets after first 30 days of live data
- KPIs map directly to the 4-stage User Journey (see `user-journey.md`)
