// 本地静态服务器：预览 site/ 目录（纯前端页面）
//   npm run site
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.ttf': 'font/ttf', '.otf': 'font/otf', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.map': 'application/json',
};
const BASE = 4180;
let port = BASE;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
});

function start(p) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && p < BASE + 20) start(p + 1);
    else throw e;
  });
  server.listen(p, '127.0.0.1', () => {
    const addr = `http://127.0.0.1:${p}/`;
    console.log(`doc2book site: ${addr}  (Ctrl+C 结束)`);
    if (process.env.NO_OPEN) return;
    if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', addr], { stdio: 'ignore', detached: true }).unref();
    else if (process.platform === 'darwin') spawn('open', [addr], { stdio: 'ignore' });
    else spawn('xdg-open', [addr], { stdio: 'ignore' });
  });
}
start(port);
