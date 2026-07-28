# ============================================================
# ArthaAI — GitHub Push Script
# Run from: ArthaAI-Financial-Advisor\ folder
# Usage:    Right-click → "Run with PowerShell"
#           OR in terminal: .\push-to-github.ps1
# ============================================================

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot   # folder where this script lives

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ArthaAI — GitHub Repo Organizer & Push  " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Set-Location $RepoRoot

# ── Step 1: Verify we're inside a git repo ──────────────────
if (-not (Test-Path ".git")) {
    Write-Host "ERROR: No .git folder found. Run this from ArthaAI-Financial-Advisor\" -ForegroundColor Red
    exit 1
}
Write-Host "[1/7] Git repo confirmed at: $RepoRoot" -ForegroundColor Green

# ── Step 2: Create folder structure ─────────────────────────
Write-Host "[2/7] Creating folder structure..." -ForegroundColor Yellow
$folders = @("prototype", "server", "docs", "prd")
foreach ($f in $folders) {
    if (-not (Test-Path $f)) {
        New-Item -ItemType Directory -Path $f | Out-Null
        Write-Host "      Created: $f/"
    } else {
        Write-Host "      Exists:  $f/"
    }
}

# ── Step 3: Move / copy files into correct folders ──────────
Write-Host "[3/7] Organising files..." -ForegroundColor Yellow

# Main prototype → prototype/
$mainProto = "yazhini\artha-ai-prototype_3.html"
if (Test-Path $mainProto) {
    git mv $mainProto "prototype\artha-ai-prototype_3.html" 2>$null
    if ($LASTEXITCODE -ne 0) { Copy-Item $mainProto "prototype\" -Force }
    Write-Host "      Moved: artha-ai-prototype_3.html → prototype/"
}

# v1 React prototype → prototype/
if (Test-Path "arthaai-demo.html") {
    git mv "arthaai-demo.html" "prototype\arthaai-demo.html" 2>$null
    if ($LASTEXITCODE -ne 0) { Copy-Item "arthaai-demo.html" "prototype\" -Force }
    Write-Host "      Moved: arthaai-demo.html → prototype/"
}

# PRD → prd/
$prd = "..\ArthaAI-PRD-v2.md"
if (Test-Path $prd) {
    Copy-Item $prd "prd\ArthaAI-PRD-v2.md" -Force
    Write-Host "      Copied: ArthaAI-PRD-v2.md → prd/"
}

# voice-api-setup.md → docs/
$voiceDoc = "yazhini\voice-api-setup.md"
if (Test-Path $voiceDoc) {
    git mv $voiceDoc "docs\voice-api-setup.md" 2>$null
    if ($LASTEXITCODE -ne 0) { Copy-Item $voiceDoc "docs\" -Force }
    Write-Host "      Moved: voice-api-setup.md → docs/"
}

# Copy server files from C:\ArthaAI-server if they exist
$srcServer = "C:\ArthaAI-server"
if (Test-Path $srcServer) {
    Write-Host "      Found C:\ArthaAI-server — copying server files..."
    Copy-Item "$srcServer\index.js"       "server\index.js"       -Force
    Copy-Item "$srcServer\package.json"   "server\package.json"   -Force
    if (Test-Path "$srcServer\package-lock.json") {
        Copy-Item "$srcServer\package-lock.json" "server\package-lock.json" -Force
    }
    Write-Host "      Copied: index.js, package.json → server/"
    Write-Host "      NOTE: node_modules will be ignored via .gitignore" -ForegroundColor DarkGray
} else {
    Write-Host "      SKIP: C:\ArthaAI-server not found — copy server/index.js manually" -ForegroundColor DarkYellow
}

# ── Step 4: Remove junk files from git tracking ─────────────
Write-Host "[4/7] Removing desktop.ini and zip files from git..." -ForegroundColor Yellow
git rm -r --cached --ignore-unmatch "*.ini" "*.zip" "node_modules/" 2>$null | Out-Null
Write-Host "      Cleaned tracked junk files"

# ── Step 5: Stage everything ─────────────────────────────────
Write-Host "[5/7] Staging all changes..." -ForegroundColor Yellow
git add -A
Write-Host "      git add -A complete"
Write-Host ""
git status --short
Write-Host ""

# ── Step 6: Commit ───────────────────────────────────────────
Write-Host "[6/7] Committing..." -ForegroundColor Yellow
$commitMsg = "feat: restructure repo + Claude API voice integration (assessment submission)

- Reorganise into prototype/, server/, docs/, prd/ folders
- Add artha-ai-prototype_3.html as main submission (voice + Claude API)
- Wire Claude proxy (localhost:3001) replacing direct Anthropic API call
- Add per-field voice mics with 10-digit phone validation on signup
- Add gender-aware TTS, markdown/emoji stripping before speech
- Add .gitignore, server/.env.example, updated README
- Remove desktop.ini and zip files from tracking"

git commit -m $commitMsg
if ($LASTEXITCODE -ne 0) {
    Write-Host "Nothing new to commit (repo already up to date)" -ForegroundColor DarkYellow
}

# ── Step 7: Push ─────────────────────────────────────────────
Write-Host "[7/7] Pushing to GitHub..." -ForegroundColor Yellow
git push origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "  SUCCESS — Code pushed to GitHub!         " -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
    $remote = git remote get-url origin
    Write-Host "  Repo URL: $remote" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Share this with Bitsom Masai for assessment." -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "Push failed. Check your remote URL and credentials:" -ForegroundColor Red
    git remote -v
}

Write-Host ""
Read-Host "Press Enter to close"
