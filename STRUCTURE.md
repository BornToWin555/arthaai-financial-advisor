# ArthaAI — Repository Structure

> Last updated: 2026-08-04 | BITSoM Capstone Submission

---

## Final Folder Structure

```
arthaai-financial-advisor/
│
├── README.md                          ← Project overview, live links, quick start
├── STRUCTURE.md                       ← This file — repo map for reference
├── DESIGN_SYSTEM.md                   ← Design tokens, component patterns, CSS vars
├── kpis.md                            ← Success metrics and KPIs
├── user-journey.md                    ← User personas and journey map
├── .gitignore                         ← Excludes .env, node_modules, desktop.ini
│
├── prototype/                         ← Frontend (single-file HTML/CSS/JS)
│   ├── artha-ai-prototype_3.html      ★ MAIN MVP — open in Chrome to run
│   └── README.md                      ← Prototype usage guide (screens, features, gaps)
│
├── server/                            ← Backend (Node.js/Express proxy)
│   ├── index.js                       ← Express server → Anthropic Claude API
│   ├── package.json                   ← Dependencies: express, cors, dotenv, @anthropic-ai/sdk
│   ├── .env.example                   ← Template — copy to .env, add ANTHROPIC_API_KEY
│   └── README.md                      ← Server setup, API reference, deployment guide
│
├── docs/                              ← Product and technical documentation
│   ├── DEPLOYMENT.md                  ← Full deployment guide (Render + GitHub Pages)
│   ├── RUNBOOK.md                     ← Non-technical reviewer / evaluator guide
│   ├── claude-api-integration.md      ← AI integration architecture and code reference
│   ├── service-blueprint-v1.html      ← Service blueprint with satisfaction curve
│   └── screen-flow-journey-mapping-v1.html  ← 11-screen user journey map
│
├── prd/                               ← Product Requirements Documents
│   ├── ARTHA-AI-Spec.docx             ← Original product spec (Word document)
│   └── README.md                      ← PRD index
│
└── _archive/                          ← Superseded files (kept for progression reference)
    ├── README.md                      ← Archive index — what each file was
    ├── arthaai-demo.html              ← v1 React/Babel prototype (no server needed)
    ├── ARTHA-AI-Prototype-v1.html     ← Early HTML prototype
    ├── ARTHA-AI-Prototype-voice.html  ← Voice-integrated prototype (pre-MVP)
    ├── voice-api-setup.md             ← Early voice/CORS notes (superseded by docs/)
    ├── push-to-github.ps1             ← One-time PowerShell utility script
    └── service-blueprint-v1_dup.html  ← Older 192-line duplicate (canonical in docs/)
```

---

## Live URLs

| Resource | URL |
|----------|-----|
| Live App | https://borntowin555.github.io/arthaai-financial-advisor/prototype/artha-ai-prototype_3.html |
| Short Link | https://bit.ly/arthaai-demo |
| Backend API | https://arthaai-server.onrender.com |
| Health Check | https://arthaai-server.onrender.com/health |
| GitHub Repo | https://github.com/BornToWin555/arthaai-financial-advisor |

---

## Key Files for Evaluators

| What to review | File |
|----------------|------|
| Run the app | `prototype/artha-ai-prototype_3.html` |
| Understand the product | `README.md` |
| AI integration details | `docs/claude-api-integration.md` |
| Design decisions | `DESIGN_SYSTEM.md` |
| Deployment architecture | `docs/DEPLOYMENT.md` |
| Product spec | `prd/ARTHA-AI-Spec.docx` |
| Success metrics | `kpis.md` |
| Server setup | `server/README.md` |
