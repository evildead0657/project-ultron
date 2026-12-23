<div align="center">

# ⚡ Project Ultron

### Build Your Own **Personal, Local-First, BYOK Autonomous AI Agent**

*Not just a passive chatbot ("Jarvis") — an autonomous, memory-powered workspace ("Ultron") where **you** own the API key, **you** own the memory, and **you** control every tool.*

[![License: MIT](https://img.shields.io/badge/License-MIT-ff3b4f.svg)](LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/Privacy-Local--First-2dd4a0.svg)](#security--privacy)
[![BYOK](https://img.shields.io/badge/BYOK-Gemini%20%7C%20OpenAI%20%7C%20Claude%20%7C%20Ollama-4f8cff.svg)](#supported-ai-providers)

</div>

---

## 👋 First Time on GitHub? Start Here!

Never used GitHub before? No problem. You can launch **Project Ultron** in **under 2 minutes**.

### Option 1: Fastest Way (No Coding / No Terminal)
1. Click the green **`<> Code`** button at the top of this page.
2. Click **`Download ZIP`** and unzip the folder on your computer or phone.
3. Open **`index.html`** in any browser (Chrome, Edge, Safari, Firefox).
4. Go to **`🔑 BYOK Keys`**, paste your own API key (or Ollama URL), and your personal Ultron is live!

### Option 2: Run with Local Server (Saves Memory to Disk)
Requires [Node.js](https://nodejs.org/) (v18+).

```bash
# 1. Download this repository
git clone https://github.com/evildead0657/project-ultron.git

# 2. Go inside the project folder
cd project-ultron

# 3. Copy the environment template (optional for CLI/server keys)
cp .env.example .env

# 4. Start Ultron (zero npm install needed!)
pnpm start
# (or: node server.js)
```

Now open your browser at: **`http://localhost:3000`**

---

## 🧠 Why Project Ultron? (Not Another Chatbot)

Most AI apps lock you into one subscription, store your chats on their servers, and only answer questions. **Project Ultron** is different:

| Feature | Normal Chatbot ("Jarvis") | Project Ultron |
| :--- | :--- | :--- |
| **API Keys** | Locked to one vendor | **BYOK** — Gemini, OpenAI, Claude, OpenRouter, Ollama |
| **Memory** | Resets or stored in cloud | **Local-first Memory Vault** + voice transcript notes |
| **Execution** | Just replies with text | **Plan → Act → Verify → Remember** autonomous loop |
| **Safety** | Black-box actions | **Approval Gate** before risky shell/file actions |
| **UI/UX** | Basic chat box | **AntiGem-style Workspace** (Sidebar, Tool Cards, MCP toggles) |

---

## 🏗 Architecture

```mermaid
flowchart LR
  User["You (Text / Voice)"] --> UI["Ultron Workspace UI"]
  UI --> BYOK["BYOK Provider Layer\n(Gemini / OpenAI / Claude / Ollama)"]
  UI --> Mem["Local Memory Vault\n(data/memory.json / browser storage)"]
  UI --> Worker["Autonomous Worker Loop\nPlan → Act → Verify → Remember"]
  Worker --> Gate["Approval Gate\n(Safe Mode)"]
  Gate --> Tools["Modular Tools / MCP\n(Files, Shell, Web, Scheduler)"]
```

---

## 📱 Cross-Platform Setup (Android, Windows, macOS)

### Android (Termux)
```bash
pkg install nodejs git
git clone https://github.com/evildead0657/project-ultron.git
cd project-ultron
node server.js
```
Open `http://localhost:3000` in Chrome.

### Windows (PowerShell)
```powershell
git clone https://github.com/evildead0657/project-ultron.git
cd project-ultron
node server.js
```

### macOS / Linux
```bash
git clone https://github.com/evildead0657/project-ultron.git
cd project-ultron
node server.js
```

---

## 🛡 Built-In Defensive Security Auditor
Project Ultron includes a **safe, local-only Security Self-Audit** for your own codebase and configs:
- Scans workspace files for accidentally hardcoded API keys or tokens
- Checks `.gitignore` and `.env` hygiene
- Provides an **OWASP Top 10 defensive checklist** (headers, auth, input validation, least privilege)
- **Strict safety rule:** Risky actions and external app permissions always require explicit user approval.

---

## 🔑 Supported AI Providers (BYOK)

Bring your own key — **Project Ultron never sends your key to any central server.**

- **Google Gemini** (`AIza...`)
- **OpenAI** (`sk-...`)
- **Anthropic Claude** (`sk-ant-...`)
- **OpenRouter** (`sk-or-...`)
- **Ollama (100% Free & Offline)** (`http://localhost:11434`)

---

## 📁 Project Structure

```text
project-ultron/
├── index.html       # AntiGem-style Ultron Workspace UI (works standalone!)
├── server.js        # Zero-dependency local Node.js server + Memory API
├── .env.example     # Safe template for API keys (never commit .env!)
├── .gitignore       # Blocks secrets, .env, and local memory data/
├── package.json     # Start script (pnpm start / node server.js)
├── LICENSE          # MIT Open Source License
└── README.md        # You are reading it!
```

---

## 🛡 Security & Privacy

- `.env` and `data/` are automatically ignored by `.gitignore`.
- **Never** paste your real API key into GitHub Issues, PRs, or public commits.
- Risky actions (shell commands, file deletion, publishing) are gated behind **Approval Mode**.

---

## 🗺 Open-Source Roadmap

- [x] AntiGem-style Workspace UI (Sidebar, Tool Cards, Approval Gate)
- [x] BYOK Key Manager (Gemini, OpenAI, Claude, OpenRouter, Ollama)
- [x] Local Memory & Voice Note Vault
- [x] Zero-dependency `server.js` with persistent `data/memory.json`
- [ ] Live provider API calls wired directly from `server.js`
- [ ] SQLite + vector search for long-term semantic memory
- [ ] Real MCP plugin loader & background cron scheduler
- [ ] One-click Docker deployment (`docker-compose.yml`)

---

## 🤝 Contributing

Ideas, UI upgrades, new MCP tools, and bug fixes are welcome!
1. **Fork** this repository.
2. Create a branch: `git checkout -b feat/my-ultron-upgrade`
3. Commit your changes and open a **Pull Request**.

---

<div align="center">
  <b>Star ⭐ this repo if you want to build your own personal Ultron!</b>
</div>
