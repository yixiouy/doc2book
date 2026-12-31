// Word(.docx) -> 书籍版式 PDF
//   node scripts/word2book.mjs "path/to/your.docx"
// 可选：--title="书名"  --author="作者"  --en（英文书，套用 theme-en.css）
// 产物：books/<文件名>.book.md（可再编辑的源文件）与 out/<文件名>.pdf
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildBook, root } from './build.mjs';

const argv = process.argv.slice(2);
const flags = {};
const positional = [];
for (const a of argv) {
  if (a.startsWith('--')) {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    if (m) flags[m[1]] = m[2] ?? true;
  } else positional.push(a);
}
const input = positional[0];
if (!input) {
  console.error('用法: node scripts/word2book.mjs "your.docx" [--title="书名"] [--author="作者"] [--en]');
  process.exit(1);
}
const docxAbs = path.resolve(input);
if (!fs.existsSync(docxAbs)) {
  console.error(`找不到文件: ${docxAbs}`);
  process.exit(1);
}
if (!/\.docx$/i.test(docxAbs)) {
  console.error('只支持 .docx（Word 2007+）。如果是 .doc，请先在 Word 里另存为 .docx。');
  process.exit(1);
}
const slug = path.basename(docxAbs).replace(/\.docx$/i, '');
const isEn = !!flags.en;
const title = flags.title || slug;
const author = flags.author || '';
const lang = isEn ? 'en' : 'zh-CN';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 1) pandoc: docx -> gfm markdown（图片抽到项目根 assets/）
const rawDir = path.join(root, '.build', '_word_raw');
fs.mkdirSync(rawDir, { recursive: true });
const rawMd = path.join(rawDir, 'raw.md');
const p = spawnSync('pandoc', [docxAbs, '-t', 'gfm', '--wrap=none', '--extract-media=assets', '-o', rawMd], {
  cwd: root,
  encoding: 'utf8',
});
if (p.status !== 0) {
  console.error('pandoc 转换失败:');
  console.error(p.stderr || p.error || 'unknown error');
  process.exit(1);
}
let md = fs.readFileSync(rawMd, 'utf8').replace(/\r\n/g, '\n');
fs.rmSync(rawDir, { recursive: true, force: true });

// 2) 规整标题层级：若最小标题是 ## 及以下，整体上移
const headingRe = /^(#{1,6})\s+(.*)$/;
let minLevel = 7;
for (const line of md.split('\n')) {
  const m = line.match(headingRe);
  if (m) minLevel = Math.min(minLevel, m[1].length);
}
if (minLevel === 7) {
  md = `# ${title} {#ch1}\n\n${md}`;
} else if (minLevel > 1) {
  md = md
    .split('\n')
    .map((line) => {
      const m = line.match(headingRe);
      return m ? `${'#'.repeat(m[1].length - minLevel + 1)} ${m[2]}` : line;
    })
    .join('\n');
}

// 2.5) 抽离脚注定义（pandoc 把全部脚注堆在文末，拆章后会跨文档失效，需按引用所在章重新分配）
const fnDefs = new Map();
{
  const src = md.split('\n');
  const kept = [];
  let i = 0;
  while (i < src.length) {
    const m = src[i].match(/^\[\^([^\]]+)\]:\s*(.*)$/);
    if (m) {
      const block = [src[i]];
      i++;
      while (i < src.length && src[i].trim() !== '' && !/^\[\^[^\]]+\]:/.test(src[i])) {
        block.push(src[i]);
        i++;
      }
      fnDefs.set(m[1], block.join('\n'));
      continue;
    }
    kept.push(src[i]);
    i++;
  }
  md = kept.join('\n');
}

// 3) 拆章，给章标题补 id，并按 "第一章 xxx" / "Chapter 1 xxx" 拆出目录章号
const lines = md.split('\n');
const preamble = [];
const chapters = [];
let cur = null;
for (const line of lines) {
  if (/^#\s+/.test(line)) {
    cur = { line, body: [] };
    chapters.push(cur);
  } else if (cur) cur.body.push(line);
  else preamble.push(line);
}
const tocItems = [];
chapters.forEach((ch, i) => {
  let text = ch.line.replace(/^#\s+/, '').trim();
  let id = `ch${i + 1}`;
  const idm = text.match(/\{#([A-Za-z0-9_-]+)\}$/);
  if (idm) {
    id = idm[1];
    text = text.replace(/\s*\{#[A-Za-z0-9_-]+\}$/, '').trim();
  }
  ch.line = `# ${text} {#${id}}`;
  ch.id = id;
  const numRe = /^((?:第[零〇一二三四五六七八九十百千0-9]+[章节卷部篇回]|Chapter\s+[0-9IVXLC]+|CHAPTER\s+[0-9IVXLC]+)\s*[:：.、-]?\s*)(.+)$/;
  const nm = text.match(numRe);
  if (nm && nm[2].trim()) {
    tocItems.push(
      `    <li class="toc-item"><span class="toc-num">${esc(nm[1].trim())}</span><a href="#${id}">${esc(nm[2].trim())}</a></li>`
    );
  } else {
    tocItems.push(`    <li class="toc-item"><a href="#${id}">${esc(text)}</a></li>`);
  }
});

// 3.5) 脚注按引用所在章重新分配（pandoc 把定义堆在文末，拆章后需跟随引用）
const takeDefs = (text) => {
  const ids = [];
  text.replace(/\[\^([^\]]+)\](?!:)/g, (all, fid) => {
    if (!ids.includes(fid)) ids.push(fid);
    return all;
  });
  return ids
    .filter((fid) => fnDefs.has(fid))
    .map((fid) => {
      const d = fnDefs.get(fid);
      fnDefs.delete(fid);
      return d;
    });
};
const preambleDefs = takeDefs(preamble.join('\n'));
chapters.forEach((ch) => {
  const bodyText = ch.body.join('\n');
  const defs = takeDefs(ch.line + '\n' + bodyText);
  if (defs.length) ch.body.push('', ...defs.flatMap((d) => [d, '']));
});
// 未被引用的脚注定义：附在最后一章
if (fnDefs.size && chapters.length) {
  chapters[chapters.length - 1].body.push('', ...[...fnDefs.values()].flatMap((d) => [d, '']));
  fnDefs.clear();
}

const cover = [
  '<section class="cover">',
  `  <h1 class="cover-title">${esc(title)}</h1>`,
  ...(author ? [`  <p class="cover-author">${esc(author)}</p>`] : []),
  '</section>',
].join('\n');
const toc = [
  '<nav id="toc" class="toc">',
  `  <h1 class="toc-title">${isEn ? 'Contents' : '目录'}</h1>`,
  '  <ol>',
  ...tocItems,
  '  </ol>',
  '</nav>',
].join('\n');

const preambleText = preamble.join('\n').trim();
const outMd = [
  cover,
  '',
  toc,
  '',
  ...(preambleText ? [preambleText + (preambleDefs.length ? '\n\n' + preambleDefs.join('\n\n') : ''), ''] : []),
  ...chapters.map((ch) => `${ch.line}\n${ch.body.join('\n')}`),
].join('\n');

// 4) 写出可编辑源文件，再走通用构建
const booksDir = path.join(root, 'books');
fs.mkdirSync(booksDir, { recursive: true });
const generated = path.join(booksDir, `${slug}.book.md`);
fs.writeFileSync(generated, outMd.trimEnd() + '\n', 'utf8');
console.log(`[word2book] 源文件: ${path.relative(root, generated)}（${chapters.length} 章）`);

const status = buildBook({
  cmd: 'build',
  id: 'word',
  source: generated,
  title,
  language: lang,
  themes: isEn ? ['themes/theme.css', 'themes/theme-en.css'] : ['themes/theme.css'],
  output: `${slug}.pdf`,
});
if (status !== 0) {
  console.error('构建失败，请查看上面的日志。');
  process.exit(status);
}
console.log(`[word2book] 完成: out/${slug}.pdf`);
