// 书籍构建：
//   node scripts/build.mjs <build|preview> [zh|en]
// 也可被 word2book.mjs 复用（import { buildBook }）。
// 流程：按行首 "# " 拆章 -> .build/<id>/front.md + chN.md（每章一个 manuscript）
//       -> 目录 href="#ch1" 改写为 ./ch1.html#ch1 -> 相对资源路径加 ../../ 前缀
//       -> 写临时 vivliostyle 配置 -> 调 CLI。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const fwd = (p) => p.replace(/\\/g, '/');

export const PROFILES = {
  zh: {
    source: 'samples/book.md',
    title: 'Lorem Ipsum Dolor',
    language: 'zh-CN',
    themes: ['themes/theme.css'],
    output: 'book.pdf',
  },
  paper: {
    source: 'samples/paper.md',
    title: '基于留白的页面节奏研究',
    language: 'zh-CN',
    themes: ['themes/theme-paper.css'],
    output: 'paper.pdf',
    split: false,
  },
  en: {
    source: 'samples/book-en.md',
    title: 'Lorem Ipsum Dolor',
    language: 'en',
    themes: ['themes/theme.css', 'themes/theme-en.css'],
    output: 'book-en.pdf',
  },
};

export function buildBook({
  cmd = 'build',
  id = 'zh',
  source, // 相对 root 或绝对路径
  title,
  language = 'zh-CN',
  themes = ['themes/theme.css'],
  output = 'book.pdf', // out/ 下的文件名
  split = true, // false = 不拆章（论文等单文档）
}) {
  const baseConfig = require(path.join(root, 'vivliostyle.config.js'));
  const { size: _ignoreSize, ...baseConfigRest } = baseConfig; // 开本交给主题 CSS 变量控制
  const srcAbs = path.isAbsolute(source) ? source : path.join(root, source);
  const md = fs.readFileSync(srcAbs, 'utf8');
  const lines = md.split(/\r?\n/);
  const frontLines = [];
  const chapters = [];
  let cur = null;
  for (const line of lines) {
    if (/^#\s+/.test(line)) {
      cur = { lines: [line], id: null };
      chapters.push(cur);
    } else {
      (cur ? cur.lines : frontLines).push(line);
    }
  }

  const idToFile = new Map();
  chapters.forEach((ch, i) => {
    const head = ch.lines[0];
    const m = head.match(/\{#([A-Za-z0-9_-]+)\}/);
    const cid = m ? m[1] : `ch${i + 1}`;
    if (!m) ch.lines[0] = `${head} {#${cid}}`;
    ch.id = cid;
    ch.file = `ch${i + 1}.html`;
    idToFile.set(cid, ch.file);
  });

  // 目录链链接：#ch1 -> ./chN.html#ch1（跨文档）
  const rewriteLinks = (text) =>
    text.replace(/href="#([A-Za-z0-9_-]+)"/g, (all, cid) =>
      idToFile.has(cid) ? `href="./${idToFile.get(cid)}#${cid}"` : all
    );

  // 资源路径：.build/<id>/ 里的 md 到项目根是 ../../，把相对 src/href 与 ![]() 前缀补上
  const rewriteAssets = (text) => {
    let t = text.replace(
      /(\b(?:src|href))="(?!#|\.\/|\.\.\/|https?:|data:|\/|mailto:)([^"]+)"/g,
      (m, attr, url) => `${attr}="../../${url}"`
    );
    t = t.replace(
      /!\[([^\]]*)\]\((?!#|https?:|data:|\/|\.\.\/)([^)\s]+)(\s+"[^"]*")?\)/g,
      (m, alt, url, ttl) => `![${alt}](../../${url}${ttl || ''})`
    );
    return t;
  };

  const buildDir = path.join(root, '.build', id);
  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.mkdirSync(buildDir, { recursive: true });

  const prep = (text) => rewriteAssets(rewriteLinks(text));
  const entries = [];
  if (!split) {
    fs.writeFileSync(path.join(buildDir, 'doc.md'), prep(md).trimEnd() + '\n', 'utf8');
    entries.push(`./.build/${id}/doc.md`);
  } else {
    fs.writeFileSync(path.join(buildDir, 'front.md'), prep(frontLines.join('\n')).trimEnd() + '\n', 'utf8');
    entries.push(`./.build/${id}/front.md`);
    chapters.forEach((ch, i) => {
      fs.writeFileSync(path.join(buildDir, `ch${i + 1}.md`), prep(ch.lines.join('\n')).trimEnd() + '\n', 'utf8');
      entries.push(`./.build/${id}/ch${i + 1}.md`);
    });
  }

  const cfg = {
    ...baseConfigRest,
    title,
    language,
    theme: themes.map((t) => fwd(path.resolve(root, t))),
    entry: entries,
    output: [{ path: fwd(path.join(root, 'out', output)), format: 'pdf' }],
    executableBrowser: baseConfig.executableBrowser,
  };
  fs.writeFileSync(
    path.join(buildDir, 'vivliostyle.config.js'),
    `module.exports = ${JSON.stringify(cfg, null, 2)};\n`,
    'utf8'
  );
  console.log(`[build] ${cmd}(${id}): front.md + ${chapters.length} chapters -> out/${output}`);

  const cliEntry = path.join(root, 'node_modules', '@vivliostyle', 'cli', 'dist', 'cli.js');
  const res = spawnSync(process.execPath, [cliEntry, cmd, '-c', path.join(buildDir, 'vivliostyle.config.js')], {
    stdio: 'inherit',
    cwd: root,
  });
  return res.status ?? 1;
}

// 直接作为 CLI 运行时
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cmd = process.argv[2] || 'build';
  const profileId = process.argv[3] || 'zh';
  const p = PROFILES[profileId];
  if (!p) {
    console.error(`Unknown profile "${profileId}". Use: zh | en`);
    process.exit(1);
  }
  process.exit(buildBook({ cmd, id: profileId, ...p }));
}
