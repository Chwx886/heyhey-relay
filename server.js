// Hey-Hey Island room/presence relay — tiny WebSocket server.
// Single shared room. Each peer stores its latest presence object;
// every change broadcasts the full peer list to everyone.
// Run: node server.js   (PORT env, default 8787)
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8787;
const peers = new Map(); // id -> { ws, presence }
let nextId = 1;

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, peers: peers.size }));
  } else {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('heyhey-island relay\n');
  }
});

const wss = new WebSocketServer({ server });

function broadcast() {
  const list = [...peers.entries()].map(([peer, p]) => ({
    peer, kind: 'viewer', presence: p.presence,
  }));
  const msg = JSON.stringify({ type: 'peers', peers: list });
  for (const p of peers.values()) {
    if (p.ws.readyState === 1) p.ws.send(msg);
  }
}

wss.on('connection', (ws) => {
  const id = 'p' + (nextId++) + '-' + Math.random().toString(36).slice(2, 8);
  peers.set(id, { ws, presence: null });
  ws.send(JSON.stringify({ type: 'welcome', peer: id }));
  broadcast();

  ws.on('message', (data) => {
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (m && m.type === 'presence') {
      const p = peers.get(id);
      if (p) { p.presence = m.presence ?? null; broadcast(); }
    }
  });

  const drop = () => { if (peers.delete(id)) broadcast(); };
  ws.on('close', drop);
  ws.on('error', drop);
});

// Keep idle connections alive through proxies (30s ping).
setInterval(() => {
  for (const p of peers.values()) if (p.ws.readyState === 1) p.ws.ping();
}, 30000);

server.listen(PORT, () => console.log('relay listening on', PORT));
