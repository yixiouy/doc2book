// 本地 HTML 交互页：拖入 docx -> 转换 -> 在线预览/下载 PDF
//   npm run ui  （或双击 word2pdf.bat）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'out');
const tmpDir = path.join(root, '.tmp-upload');
const BASE_PORT = 4173;
let PORT = BASE_PORT;

const PAGE = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Word 转书 · doc2book</title>
<style>
  :root { --ink:#1c1b1a; --muted:#6f6f6a; --line:#d9d7cf; --bg:#f4f3ee; --card:#fff; --accent:#8a2f2f; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:14px/1.6 "Noto Sans SC","Microsoft YaHei",system-ui,sans-serif; }
  .wrap { max-width: 980px; margin: 0 auto; padding: 28px 20px 60px; }
  h1 { font-size: 20px; font-weight: 600; margin: 0 0 4px; letter-spacing: .02em; }
  .sub { color: var(--muted); font-size: 13px; margin-bottom: 20px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 18px; margin-bottom: 16px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 16px; }
  label { display:block; font-size: 12px; color: var(--muted); margin-bottom: 4px; }
  input[type=text], select { width:100%; padding: 8px 10px; border:1px solid var(--line); border-radius:4px; font: inherit; background:#fff; color:inherit; }
  .drop { border: 1.5px dashed #b9b5a8; border-radius: 8px; padding: 34px 16px; text-align: center; color: var(--muted); cursor: pointer; transition: .15s; background:#faf9f5; }
  .drop.hover { border-color: var(--accent); background:#f6efec; color:var(--ink); }
  .drop strong { color: var(--ink); font-weight: 600; }
  .file { margin-top: 10px; font-size: 13px; color: var(--ink); }
  .row { display:flex; gap: 12px; align-items:center; margin-top: 16px; }
  button { background: var(--ink); color:#fff; border:none; border-radius:4px; padding: 9px 22px; font: inherit; cursor:pointer; }
  button:disabled { opacity:.4; cursor: default; }
  .status { font-size: 13px; color: var(--muted); margin-top: 10px; min-height: 1.4em; white-space: pre-wrap; }
  .err { color: var(--accent); }
  .result { display:none; }
  .result a.btn { display:inline-block; margin-right: 14px; color: var(--accent); text-decoration:none; border-bottom:1px solid currentColor; }
  iframe { width:100%; height: 76vh; border: 1px solid var(--line); border-radius:4px; margin-top: 12px; background:#fff; }
  .recent { list-style:none; margin:0; padding:0; columns: 2; }
  .recent li { margin: 3px 0; font-size: 13px; }
  .recent a { color: var(--ink); text-decoration:none; border-bottom:1px dotted #aaa; }
</style>
</head>
<body>
<div class="wrap">
  <h1>Word 转书</h1>
  <div class="sub">拖入一个 .docx，生成书籍排版的 PDF。生成后可在下方直接预览。</div>

  <div class="card">
    <div class="drop" id="drop">
      <strong>把 .docx 拖到这里</strong>，或点击选择文件
      <input type="file" id="file" accept=".docx" hidden>
    </div>
    <div class="file" id="fileName">尚未选择文件</div>

    <div class="grid" style="margin-top:14px">
      <div><label>书名（留空用文件名）</label><input type="text" id="title" placeholder="例如：我的第一本书"></div>
      <div><label>作者（可留空）</label><input type="text" id="author" placeholder="例如：无名氏"></div>
      <div><label>语言 / 版式</label>
        <select id="lang"><option value="zh">中文（简体排版）</option><option value="en">English</option></select>
      </div>
      <div><label>章节来源</label><input type="text" value="Word 的“标题 1”样式 = 每章（自动生成封面与目录）" disabled></div>
    </div>

    <div class="row">
      <button id="go" disabled>转换并预览</button>
      <span class="status" id="status"></span>
    </div>
  </div>

  <div class="card result" id="result">
    <div><a class="btn" id="openPdf" target="_blank" href="#">在新标签打开 PDF</a> <a class="btn" id="dlPdf" download href="#">下载</a></div>
    <iframe id="preview"></iframe>
  </div>

  <div class="card">
    <div class="sub" style="margin:0 0 8px">out/ 里已有的 PDF</div>
    <ul class="recent" id="recent"></ul>
  </div>
</div>

<script>
const $ = (id) => document.getElementById(id);
let selected = null;

const drop = $('drop'), file = $('file');
drop.onclick = () => file.click();
drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('hover'); };
drop.ondragleave = () => drop.classList.remove('hover');
drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('hover'); if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); };
file.onchange = () => { if (file.files[0]) pick(file.files[0]); };

function pick(f) {
  if (!/\\.docx$/i.test(f.name)) { setStatus('只支持 .docx 文件（.doc 请先在 Word 里另存为 .docx）', true); return; }
  selected = f;
  $('fileName').textContent = '已选择：' + f.name + '（' + (f.size/1024/1024).toFixed(2) + ' MB）';
  $('go').disabled = false;
  if (!$('title').value) $('title').placeholder = f.name.replace(/\\.docx$/i, '');
  setStatus('');
}

function setStatus(t, err) { const s = $('status'); s.textContent = t; s.className = 'status' + (err ? ' err' : ''); }

$('go').onclick = async () => {
  if (!selected) return;
  $('go').disabled = true;
  $('result').style.display = 'none';
  setStatus('正在转换，请稍候（pandoc 抽文本 → 拆章 → Vivliostyle 排版）…');
  try {
    const q = new URLSearchParams({ name: selected.name, title: $('title').value.trim(), author: $('author').value.trim(), lang: $('lang').value });
    const res = await fetch('/convert?' + q.toString(), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: await selected.arrayBuffer() });
    const data = await res.json();
    if (!data.ok) { setStatus('转换失败：\\n' + (data.error || '未知错误'), true); return; }
    setStatus('完成：' + data.name + '（' + (data.pages ? data.pages + ' 页' : '') + '）');
    $('openPdf').href = data.pdf; $('dlPdf').href = data.pdf;
    $('preview').src = data.pdf + '?t=' + Date.now();
    $('result').style.display = 'block';
    loadRecent();
  } catch (e) {
    setStatus('请求失败：' + e.message, true);
  } finally {
    $('go').disabled = false;
  }
};

async function loadRecent() {
  const r = await fetch('/api/recent'); const j = await r.json();
  $('recent').innerHTML = j.files.map(f => '<li><a href="/pdf/' + encodeURIComponent(f.name) + '" target="_blank">' + f.name + '</a></li>').join('') || '<li style="color:var(--muted)">（暂无）</li>';
}
loadRecent();
</script>
</body>
</html>`;

function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function listPdfs() {
  if (!fs.existsSync(outDir)) return [];
  return fs
    .readdirSync(outDir)
    .filter((f) => f.toLowerCase().endsWith('.pdf'))
    .map((name) => ({ name, mtime: fs.statSync(path.join(outDir, name)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime)
    .map(({ name }) => ({ name }));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(PAGE);
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/recent') {
    json(res, 200, { files: listPdfs() });
    return;
  }
  if (req.method === 'GET' && url.pathname.startsWith('/pdf/')) {
    const name = path.basename(decodeURIComponent(url.pathname.slice(5)));
    const p = path.join(outDir, name);
    if (!/\.pdf$/i.test(name) || !fs.existsSync(p)) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename*=UTF-8\'\'' + encodeURIComponent(name) });
    fs.createReadStream(p).pipe(res);
    return;
  }
  if (req.method === 'POST' && url.pathname === '/convert') {
    const name = path.basename(url.searchParams.get('name') || '').replace(/[\\/:*?"<>|]/g, '_');
    if (!/\.docx$/i.test(name)) { json(res, 400, { ok: false, error: '只支持 .docx' }); return; }
    const title = (url.searchParams.get('title') || '').trim();
    const author = (url.searchParams.get('author') || '').trim();
    const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'zh';
    fs.mkdirSync(tmpDir, { recursive: true });
    const uploadPath = path.join(tmpDir, name);
    const chunks = [];
    let size = 0;
    req.on('data', (c) => { size += c.length; if (size > 200 * 1024 * 1024) { req.destroy(); } chunks.push(c); });
    req.on('end', () => {
      fs.writeFileSync(uploadPath, Buffer.concat(chunks));
      const args = [path.join(root, 'scripts', 'word2book.mjs'), uploadPath];
      if (title) args.push(`--title=${title}`);
      if (author) args.push(`--author=${author}`);
      if (lang === 'en') args.push('--en');
      const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
      try { fs.unlinkSync(uploadPath); } catch {}
      const log = ((r.stdout || '') + '\n' + (r.stderr || '')).trim();
      if (r.status !== 0) { json(res, 200, { ok: false, error: log.slice(-3000) }); return; }
      const pdfName = path.basename(uploadPath).replace(/\.docx$/i, '') + '.pdf';
      const m = log.match(/SUCCESS Finished building .*?([^\s\\/]+\.pdf)/);
      json(res, 200, { ok: true, name: pdfName, pdf: '/pdf/' + encodeURIComponent(pdfName), log: log.slice(-1500) });
    });
    return;
  }
  res.writeHead(404); res.end('not found');
});

function start(port) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && port < BASE_PORT + 20) start(port + 1);
    else throw e;
  });
  server.listen(port, '127.0.0.1', () => {
    PORT = port;
    const addr = `http://127.0.0.1:${port}`;
    console.log(`doc2book UI: ${addr}  (Ctrl+C 结束)`);
    if (process.env.NO_OPEN) return;
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', addr], { stdio: 'ignore', detached: true }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [addr], { stdio: 'ignore' });
    } else {
      spawn('xdg-open', [addr], { stdio: 'ignore' });
    }
  });
}
start(PORT);
