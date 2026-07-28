# ArthaAI Financial Advisor — Non-Technical Reviewer Runbook

This guide is for a non-technical reviewer who wants to open the GitHub repo, run the app, and evaluate the final prototype without needing developer skills.

## 1. Open the GitHub repository

1. Go to: `https://github.com/BornToWin555/arthaai-financial-advisor`
2. Click the `main` branch if it is not already selected.
3. Browse the folders:
   - `prototype/` → contains the working demo pages
   - `server/` → contains the backend proxy server that sends AI requests safely
   - `docs/` → contains design and product documentation
   - `prd/` → contains the product requirements document

## 2. What to review first

Start with the files that describe the product and the prototype:

- `README.md` → overview and architecture
- `RUNBOOK.md` → this guide
- `docs/user-journey.md` → who the app is built for and why
- `docs/claude-api-integration.md` → how the AI connection works
- `prototype/artha-ai-prototype_3.html` → main voice-enabled demo
- `prototype/arthaai-demo.html` → simple browser prototype fallback

## 3. Best way to run the prototype

### Option A: Review with the live supported prototype

This is the best path if you have a developer or host available to start the backend.

1. Open the `server` folder in the repo.
2. Install the Node packages and start the backend:

```powershell
cd server
npm install
```

3. Create the environment file:

```powershell
copy .env.example .env
```

4. Open `.env` using Notepad or a text editor.
5. Paste your Anthropic API key after `ANTHROPIC_API_KEY=` and save the file.

6. Start the server:

```powershell
node index.js
```

7. Open Chrome and go to the prototype page:

- `prototype/artha-ai-prototype_3.html`

This page connects to the server and lets the reviewer test the AI and voice workflow.

### Option B: Review the demo page without the AI backend

If the backend cannot be started, open:

- `prototype/arthaai-demo.html`

This page still shows the app flow and screens, but it does not require the API key or server.

## 4. How the reviewer should evaluate the app

### Key review tasks

- Open the main prototype page in Chrome.
- Allow microphone access when the browser asks.
- Select a language and go through the sign-up flow.
- Test voice input and listen to the spoken responses.
- Check the AI assistant feature in the dashboard.
- Use the scam-checking example and the remittance cost comparison.
- Verify the prototype supports Indian languages and uses simple, local terms.

### What to observe

- Is it easy to open and use?
- Does the voice assistant understand spoken commands?
- Does the interface show clear next steps?
- Does it feel tailored for first-time smartphone users?
- Is the guidance direct and supportive?

## 5. Notes for non-technical reviewers

- You do not need to write code.
- If any instructions mention `npm` or `Node.js`, those are only for the person helping to start the backend.
- If the voice page does not work immediately, make sure Chrome has microphone permission.
- The `server` folder is only needed to connect the app to the AI safely.

## 6. Files that matter most for this review

- `prototype/artha-ai-prototype_3.html` — main reviewable experience
- `server/index.js` — AI proxy server logic
- `docs/voice-api-setup.md` — voice and browser configuration notes
- `docs/service-blueprint-v1.html` — product design and service flow
- `prd/ArthaAI-PRD-v2.md` — product goals and evaluation criteria

## 7. Final checklist

- [ ] Opened GitHub repo and confirmed files exist
- [ ] Viewed the `prototype` folder
- [ ] Started the backend server or opened the fallback demo
- [ ] Tested the voice assistant and user flow
- [ ] Reviewed the product documentation
- [ ] Captured notes on usability, clarity, and experience

---

If you need more help, ask the developer to start the server and open `prototype/artha-ai-prototype_3.html` in Chrome.
