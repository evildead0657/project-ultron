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
    'Architecture: AntiGem-style workspace + BYOK + Local Memory',
    'Security: Risky shell commands always require Approval Gate'
  ], null, 2));
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, name: 'Project Ultron', version: '0.1.0', localFirst: true });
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

  // Serve index.html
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
  console.log(`\n⚡ Project Ultron is live at: http://localhost:${PORT}`);
  console.log(`🧠 Local Memory Vault: ${MEMORY_FILE}`);
  console.log(`🔒 Privacy: Local-first (no telemetry, BYOK keys stay on your device)\n`);
});
