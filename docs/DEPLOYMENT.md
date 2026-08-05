# ArthaAI — Complete Deployment Guide

> Covers everything from cloning the repo to a live production URL.
> Written so any developer — or BITSoM evaluator — can reproduce the full deployment from scratch.

---

## Architecture Overview

```
User (Chrome browser)
        │
        │  HTTPS
        ▼
GitHub Pages                               Render.com (Free Tier)
prototype/artha-ai-prototype_3.html  ──►  https://arthaai-server.onrender.com/api/chat
                                                      │
                                          ANTHROPIC_API_KEY (Render env var)
                                                      │
                                                      ▼
                                          Anthropic Claude API
                                          (claude-haiku-4-5-20251001)
                                                      │
                                          AI reply (plain text, markdown stripped)
                                                      │
        ◄─────────────────────────────────────────────┘
              Voice TTS reads the response aloud
```

**Why a proxy server?**
The Anthropic API key must never appear in frontend JavaScript (anyone can View Source). The Node.js server is the secure middleman — the browser never sees the key.

---

## Live URLs (Current Production)

| Resource | URL |
|----------|-----|
| **Live App** | https://borntowin555.github.io/arthaai-financial-advisor/prototype/artha-ai-prototype_3.html |
| **Short Link** | https://bit.ly/arthaai-demo |
| **Backend** | https://arthaai-server.onrender.com |
| **Health Check** | https://arthaai-server.onrender.com/health |
| **GitHub Repo** | https://github.com/BornToWin555/arthaai-financial-advisor |

---

## Part 1 — Local Development Setup

### Step 1 — Prerequisites

Make sure you have these installed:

```bash
node --version    # Should be v18 or higher
npm --version     # Comes with Node
git --version     # Any recent version
```

Install Node.js from https://nodejs.org if not present.

### Step 2 — Clone the Repository

```bash
git clone https://github.com/BornToWin555/arthaai-financial-advisor.git
```
> Downloads the full repo to your machine.

```bash
cd arthaai-financial-advisor
```
> Navigate into the project folder.

### Step 3 — Set Up the Backend Server

```bash
cd server
```
> Move into the server subfolder — all backend files live here.

```bash
npm install
```
> Installs all Node.js dependencies listed in `package.json`:
> `express` (web server), `cors` (cross-origin requests), `dotenv` (env vars), `@anthropic-ai/sdk` (Claude API client).

```bash
cp .env.example .env
```
> Creates your local `.env` file from the template.
> On Windows PowerShell use: `Copy-Item .env.example .env`

Now open `.env` in any text editor and add your API key:
```
ANTHROPIC_API_KEY=sk-ant-api03-your-actual-key-here
PORT=3001
```
> The `.env` file is gitignored — it will never be committed to GitHub.

```bash
node index.js
```
> Starts the server locally. You should see:
> ```
> ✅ ArthaAI server running on http://localhost:3001
>    API key loaded: YES ✓
> ```

### Step 4 — Open the Prototype

Open `prototype/artha-ai-prototype_3.html` directly in Chrome.

Or serve it via HTTP to avoid microphone permission re-prompts:

```bash
# In a new terminal window
cd prototype
npx serve .
```
> `npx serve` starts a local HTTP server without needing a global install.
> Open http://localhost:3000/artha-ai-prototype_3.html in Chrome.

> **Important:** Use Chrome. Firefox and Safari have limited Web Speech API support.

---

## Part 2 — Pushing Code to GitHub

### Step 5 — Initialize Git (first time only)

If starting from scratch (not cloned):
```bash
git init
```
> Initialises a new git repository in the current folder.

```bash
git remote add origin https://github.com/BornToWin555/arthaai-financial-advisor.git
```
> Links your local repo to the remote GitHub repository.

### Step 6 — Standard Commit and Push

```bash
git add <filename>
```
> Stages a specific file for commit. Use `git add .` to stage all changed files.

```bash
git status
```
> Shows which files are staged, modified, or untracked. Run this before committing to verify.

```bash
git commit -m "feat: your change description"
```
> Saves a snapshot of staged files with a message.
> Convention: prefix with `feat:`, `fix:`, `docs:`, or `chore:`.

```bash
git push origin main
```
> Uploads the commit to GitHub's `main` branch.
> This automatically triggers:
> - Render.com to redeploy the backend (if `server/` files changed)
> - GitHub Pages to redeploy the frontend (if `prototype/` files changed)

### Step 7 — Fixing Common Git Issues

**If push is rejected (remote has newer commits):**
```bash
git pull origin main --no-rebase
git push origin main
```
> Fetches and merges remote changes before pushing.

**If Windows `desktop.ini` corrupts `.git/refs/heads/`:**
```powershell
# Run PowerShell as Administrator
Remove-Item -Force -Path ".git\refs\heads\desktop.ini"
git push origin main
```
> Google Drive syncs `desktop.ini` Windows metadata files into `.git/` folders, which corrupts git. The above removes the corrupt file.

**To rename/move files and keep git history:**
```bash
git mv old-path/file.ext new-path/file.ext
```
> Use `git mv` instead of regular move — otherwise git treats it as delete + new file and loses history.

---

## Part 3 — Backend Deployment on Render.com

### Step 8 — Create a Render Account

Go to https://render.com → Sign up (use GitHub login for easier repo access).

### Step 9 — Create a New Web Service

1. Dashboard → **New → Web Service**
2. Connect repository: select `BornToWin555/arthaai-financial-advisor`
3. Fill in the settings:

| Field | Value | Why |
|-------|-------|-----|
| Name | `arthaai-server` | Display name on Render |
| Language | `Node` | Runtime environment |
| Branch | `main` | Deploys from main branch |
| Root Directory | `server` | Tells Render to run commands inside `/server` subfolder |
| Build Command | `npm install` | Installs dependencies on each deploy |
| Start Command | `node index.js` | Starts the Express server |
| Instance Type | Free | $0/month — sufficient for capstone demo |
| Health Check Path | `/health` | Render pings this URL to confirm the server is alive |

### Step 10 — Add Environment Variables

Scroll down to **Environment Variables** before clicking Deploy:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-api03-...` (your actual key) |

> Never put the API key in `server/index.js` or any committed file.
> Render stores it encrypted and injects it at runtime as `process.env.ANTHROPIC_API_KEY`.

### Step 11 — Deploy

Click **Create Web Service**.

Render will:
1. Clone your repo
2. `cd server && npm install` — installs 4 packages (~94 total with dependencies)
3. `node index.js` — starts the server
4. Ping `/health` — confirms it's alive
5. Show **Live** badge ✅

Expected log output on success:
```
==> Running build command 'npm install'...
up to date, audited 94 packages in 301ms
==> Build successful 🎉
==> Running 'node index.js'
✅ ArthaAI server running on http://localhost:10000
   API key loaded: YES ✓
==> Your service is live 🎉
==> Available at https://arthaai-server.onrender.com
```

### Step 12 — Verify the Backend is Running

Open in browser:
```
https://arthaai-server.onrender.com/health
```
Expected response:
```json
{ "status": "ok", "message": "ArthaAI proxy server is running" }
```

### Step 13 — Triggering a Re-deploy

Render auto-deploys on every `git push origin main`.

To trigger manually:
**Render Dashboard → arthaai-server → Manual Deploy → Deploy latest commit**

---

## Part 4 — Frontend Deployment on GitHub Pages

### Step 14 — Point the Prototype to the Render URL

In `prototype/artha-ai-prototype_3.html`, find and set:
```javascript
const PROXY_URL = "https://arthaai-server.onrender.com/api/chat";
```
> This is the only line that connects the frontend to the backend.
> For local development, change it to `http://localhost:3001/api/chat`.

Push the change:
```bash
git add prototype/artha-ai-prototype_3.html
git commit -m "feat: point PROXY_URL to Render backend"
git push origin main
```

### Step 15 — Enable GitHub Pages

1. Go to https://github.com/BornToWin555/arthaai-financial-advisor
2. **Settings** tab → **Pages** (left sidebar)
3. Under **Source** → select **Deploy from a branch**
4. Branch: `main` | Folder: `/ (root)`
5. Click **Save**

GitHub Pages builds in ~60 seconds. Your app is now live at:
```
https://borntowin555.github.io/arthaai-financial-advisor/prototype/artha-ai-prototype_3.html
```

Every future `git push origin main` auto-updates the live page within ~60 seconds.

### Step 16 — Create a Short Link (Optional)

Go to https://bit.ly → Create → paste the GitHub Pages URL → set custom back-half: `arthaai-demo`

Short link: **https://bit.ly/arthaai-demo**

---

## Part 5 — CORS Configuration

The server must explicitly allow the origins that call it. In `server/index.js`:

```javascript
app.use(cors({
  origin: function(origin, callback) {
    if (
      !origin ||                          // Allows: curl, Postman, server-to-server
      origin === 'null' ||               // Allows: file:// (opening HTML directly)
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || // Allows: local dev
      origin === 'https://borntowin555.github.io'  // Allows: GitHub Pages
    ) {
      callback(null, true);
    } else {
      callback(new Error('CORS blocked: ' + origin));
    }
  },
  credentials: false
}));
```

**If you host the frontend on a different domain**, add it to the origin check and push — Render will auto-redeploy.

---

## Part 6 — Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| Splash shows old bar-chart icon instead of logo | Cached old HTML file | Hard refresh `Ctrl+Shift+R` or wait 2–3 min for GitHub Pages CDN |
| Trial screen text shows in English despite other language selected | `state.lang` not set before `renderTrialScreen()` — shouldn't happen in normal flow | Check OTP handler calls `renderTrialScreen()` after `state.user.signedUp = true` |
| Trial screen appears blank | `TRIAL_STRINGS` missing the user's lang code | Falls back to `en` automatically — check `TRIAL_STRINGS` in prototype JS |
| AI chat shows error toast | Render server cold-started | Wait 30–50s, retry. Pre-warm by opening `/health` before demo. |
| **Chatbot replies in English despite non-English language selected** | **Old server code running on Render** | **Trigger a manual redeploy on Render: Dashboard → arthaai-server → Manual Deploy → Deploy latest commit** |
| Chatbot routes banking questions to location handler | Overly broad `locationRequest` regex in `server/index.js` | Ensure commit `f56cb77` or later is deployed — it removes `बैंक`/`बँक` from the regex |
| `MODULE_NOT_FOUND` on Render | Package missing from `server/package.json` | Add the package to `dependencies`, push — Render reinstalls |
| Push rejected: `non-fast-forward` | Remote has newer commits | `git pull origin main --no-rebase` then push again |
| `fatal: bad object refs/heads/desktop.ini` | Windows desktop.ini in `.git/refs/heads/` | Delete file as Administrator (see Step 7) |
| Voice mic not working | Not Chrome, or HTTP instead of HTTPS | Use Chrome. Serve via HTTPS or `npx serve` locally |
| GitHub Pages showing old version | CDN cache | Hard refresh `Ctrl+Shift+R` or wait 2–3 min |
| CORS error in browser console | Frontend origin not in allowlist | Add origin to `server/index.js` cors config, push |
| `audited 1 package` on Render | Empty `dependencies` in package.json | Ensure all 4 packages listed in `server/package.json` |
| Build fails — wrong directory | Root Directory not set to `server` | Render Settings → update Root Directory to `server` |

---

## Part 7 — Environment Variables Reference

| Variable | File / Location | Required | Notes |
|----------|----------------|----------|-------|
| `ANTHROPIC_API_KEY` | `server/.env` (local) or Render env vars (production) | Yes | Never commit. Starts with `sk-ant-` |
| `PORT` | Auto-set by Render | No | Render injects this. Defaults to `3001` locally |

---

## Summary — Commands Cheatsheet

```bash
# Clone
git clone https://github.com/BornToWin555/arthaai-financial-advisor.git
cd arthaai-financial-advisor

# Local server setup
cd server && npm install
cp .env.example .env        # then add ANTHROPIC_API_KEY to .env
node index.js               # starts on http://localhost:3001

# Push update to GitHub (triggers auto-deploy on Render + GitHub Pages)
git add <files>
git status                  # verify what's staged
git commit -m "feat: description"
git push origin main

# Verify backend is live
curl https://arthaai-server.onrender.com/health

# Move files while keeping git history
git mv old/path.ext new/path.ext

# Fix Windows desktop.ini git corruption (PowerShell as Admin)
Remove-Item -Force -Path ".git\refs\heads\desktop.ini"

# Fix a git index.lock left by a crashed process (PowerShell as Admin)
Remove-Item -Force -Path ".git\index.lock"

# Server code lives in server/ — update and push it:
git add server/index.js
git commit -m "fix: description of server change"
git push origin main
# → Render auto-deploys if connected; or: Render Dashboard → Manual Deploy

# Emergency: restore prototype if a force-push from server/ folder overwrote GitHub
# (Run from the ArthaAI-Financial-Advisor folder, not from ArthaAI-server)
git push --force origin main
```

---

## Deployment History

| Date | Commit | What Changed |
|------|--------|-------------|
| 2026-08-05 | `5bd8c74` | Full i18n for all 13 languages — scheme/savings names, chatbot keys, context chips (ta/gu/ur/kn/or/ml/pa) |
| 2026-08-05 | `f56cb77` | Fix: AI chatbot language response — tightened `locationRequest` regex, added all 13 languages to location reply functions |
| 2026-08-05 | *(pending push)* | Splash redesign — ArthaAI SVG logo, 12-language flash, `--lime-ink` (#16210A) background |
| 2026-08-05 | *(pending push)* | Trial screen — post-OTP welcome offer in all 13 languages via `TRIAL_STRINGS`, ₹19/month after 30-day free trial |
