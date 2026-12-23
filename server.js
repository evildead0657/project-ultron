const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const MEMORY_FILE = path.join(DATA_DIR, 'memory.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(MEMORY_FILE)) {
  fs.writeFileSync(MEMORY_FILE, JSON.stringify([
    'Architecture: Future Ultron local-first workspace + BYOK + Memory Vault',
    'Security: Explicit Approval Gate + defensive OWASP self-audit enabled'
  ], null, 2));
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Defensive self-audit: scans ONLY this local project directory for common secret patterns & hygiene
function runLocalSelfAudit() {
  const findings = [];
  const skip = new Set(['.git', 'node_modules', 'data']);
  const secretRegex = /(AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{20,}|ghp_[0-9A-Za-z]{20,})/;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      const rel = path.relative(ROOT, full);
      if (entry.name === '.env') {
        findings.push({ severity: 'HIGH', file: rel, issue: 'Local .env exists — ensure it stays in .gitignore and is never committed.' });
      }
      if (/\.(js|json|html|md|txt|env|yml|yaml)$/i.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        if (secretRegex.test(content)) {
          findings.push({ severity: 'HIGH', file: rel, issue: 'Possible hardcoded API key or token pattern detected.' });
        }
      }
    }
  }

  walk(ROOT);
  const hasGitignore = fs.existsSync(path.join(ROOT, '.gitignore'));
  const hasSecurityMd = fs.existsSync(path.join(ROOT, 'SECURITY.md'));
  return {
    ok: true,
    platform: process.platform,
    node: process.version,
    scannedRoot: path.basename(ROOT),
    checks: { gitignore: hasGitignore, securityPolicy: hasSecurityMd },
    findings,
    score: findings.length === 0 && hasGitignore && hasSecurityMd ? 100 : Math.max(40, 100 - findings.length * 25)
  };
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, name: 'Project Ultron', version: '0.2.0', platform: process.platform, localFirst: true });
  }

  if (req.url === '/api/audit' && req.method === 'GET') {
    try {
      return sendJson(res, 200, runLocalSelfAudit());
    } catch {
      return sendJson(res, 500, { error: 'Self-audit failed' });
    }
  }

  if (req.url === '/api/chat' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { provider = 'openai', message = '', apiKey = '', model = '', memory = [] } = JSON.parse(body || '{}');
        if (!message.trim()) return sendJson(res, 400, { error: 'Message is empty' });
        const sys = 'You are Project Ultron, a concise, helpful local-first autonomous AI assistant.' +
          (memory.length ? `\nUser Memory:\n- ${memory.slice(0, 8).join('\n- ')}` : '');

        if (provider === 'openai') {
          const key = (apiKey || process.env.OPENAI_API_KEY || '').trim();
          if (!key) return sendJson(res, 400, { error: 'OpenAI API key missing. Add it in BYOK Keys tab or .env (OPENAI_API_KEY).' });
          const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({
              model: model || 'gpt-4o-mini',
              messages: [{ role: 'system', content: sys }, { role: 'user', content: message }]
            })
          });
          const data = await upstream.json();
          if (!upstream.ok) return sendJson(res, upstream.status, { error: data?.error?.message || `OpenAI API error (${upstream.status})` });
          return sendJson(res, 200, { ok: true, provider: 'openai', reply: data?.choices?.[0]?.message?.content || '(Empty response)' });
        }

        if (provider === 'gemini') {
          const key = (apiKey || process.env.GEMINI_API_KEY || '').trim();
          if (!key) return sendJson(res, 400, { error: 'Gemini (AI Studio) API key missing. Add it in BYOK Keys tab or .env (GEMINI_API_KEY).' });
          const m = model || 'gemini-2.0-flash';
          const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(key)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${sys}\n\nUser: ${message}` }] }]
            })
          });
          const data = await upstream.json();
          if (!upstream.ok) return sendJson(res, upstream.status, { error: data?.error?.message || `Gemini API error (${upstream.status})` });
          const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '(Empty response)';
          return sendJson(res, 200, { ok: true, provider: 'gemini', reply });
        }

        if (provider === 'anthropic') {
          const key = (apiKey || process.env.ANTHROPIC_API_KEY || '').trim();
          if (!key) return sendJson(res, 400, { error: 'Anthropic Claude API key missing. Add it in BYOK Keys tab or .env (ANTHROPIC_API_KEY).' });
          const upstream = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
            body: JSON.stringify({
              model: model || 'claude-3-5-sonnet-20241022',
              max_tokens: 1024,
              system: sys,
              messages: [{ role: 'user', content: message }]
            })
          });
          const data = await upstream.json();
          if (!upstream.ok) return sendJson(res, upstream.status, { error: data?.error?.message || `Anthropic API error (${upstream.status})` });
          const reply = data?.content?.map(c => c.text).join('') || '(Empty response)';
          return sendJson(res, 200, { ok: true, provider: 'anthropic', reply });
        }

        if (provider === 'openrouter') {
          const key = (apiKey || process.env.OPENROUTER_API_KEY || '').trim();
          if (!key) return sendJson(res, 400, { error: 'OpenRouter API key missing. Add it in BYOK Keys tab or .env (OPENROUTER_API_KEY).' });
          const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({
              model: model || 'openrouter/auto',
              messages: [{ role: 'system', content: sys }, { role: 'user', content: message }]
            })
          });
          const data = await upstream.json();
          if (!upstream.ok) return sendJson(res, upstream.status, { error: data?.error?.message || `OpenRouter API error (${upstream.status})` });
          return sendJson(res, 200, { ok: true, provider: 'openrouter', reply: data?.choices?.[0]?.message?.content || '(Empty response)' });
        }

        if (provider === 'ollama') {
          const base = (apiKey || process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/+$/, '');
          const upstream = await fetch(`${base}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: model || 'llama3.2', prompt: `${sys}\n\nUser: ${message}`, stream: false })
          });
          const data = await upstream.json();
          if (!upstream.ok) return sendJson(res, upstream.status, { error: data?.error || `Ollama error (${upstream.status})` });
          return sendJson(res, 200, { ok: true, provider: 'ollama', reply: data?.response || '(Empty response)' });
        }

        return sendJson(res, 400, { error: `Unknown provider: ${provider}` });
      } catch (err) {
        return sendJson(res, 500, { error: err?.message || 'Chat request failed' });
      }
    });
    return;
  }

  if (req.url === '/api/memory' && req.method === 'GET') {
    try {
      const mem = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf8'));
      return sendJson(res, 200, { memory: mem });
    } catch {
      return sendJson(res, 500, { error: 'Failed to read memory.json' });
    }
  }

  if (req.url === '/api/memory' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        if (Array.isArray(parsed.memory)) {
          fs.writeFileSync(MEMORY_FILE, JSON.stringify(parsed.memory, null, 2));
          return sendJson(res, 200, { ok: true, count: parsed.memory.length });
        }
        return sendJson(res, 400, { error: 'Expected { memory: string[] }' });
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON' });
      }
    });
    return;
  }

  const filePath = path.join(ROOT, req.url === '/' ? 'index.html' : req.url);
  if (filePath.startsWith(ROOT) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' }[ext] || 'text/plain';
    res.writeHead(200, { 'Content-Type': mime });
    return fs.createReadStream(filePath).pipe(res);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`\n⚡ Future Ultron v0.2.0 live at: http://localhost:${PORT}`);
  console.log(`🖥 Platform: ${process.platform} (${process.version})`);
  console.log(`🧠 Local Memory Vault: ${MEMORY_FILE}`);
  console.log(`🛡 Defensive Self-Audit API: http://localhost:${PORT}/api/audit\n`);
});
