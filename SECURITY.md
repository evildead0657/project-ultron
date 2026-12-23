# Security Policy

Project Ultron is designed to be **local-first and BYOK (Bring Your Own Key)**.

## Security Guarantees
- **No hardcoded secrets:** No API keys, tokens, or credentials are stored in this repository.
- **Local-only keys:** Users supply their own keys in browser `localStorage` or a local `.env` file (ignored by `.gitignore`).
- **Local-only memory:** Memory data is stored locally under `data/memory.json` (ignored by `.gitignore`).
- **Path traversal protection:** `server.js` validates resolved file paths remain inside the repository root.
- **Approval Gate:** Risky actions require explicit user approval before execution.

## Reporting a Vulnerability
If you find a security issue, please open a private security advisory on GitHub instead of posting API keys or exploits publicly.
