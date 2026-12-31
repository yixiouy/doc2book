// 由 samples/lorem-ipsum.md 生成：
//   samples/lorem-ipsum.docx（纯测试稿，供网页上传）
//   samples/book.md / samples/book-en.md（加封面与目录 HTML，供 CLI 构建）
// 用法：npm run samples
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'samples');
const lorem = fs.readFileSync(path.join(dir, 'lorem-ipsum.md'), 'utf8');

const coverZh = `<!-- 封面 -->
<section class="cover">
  <h1 class="cover-title">Lorem Ipsum Dolor</h1>
  <p class="cover-subtitle">一本用于测试排版的样书</p>
  <p class="cover-author">Cicero</p>
</section>

<!-- 目录 -->
<nav id="toc" class="toc">
  <h1 class="toc-title">目录</h1>
  <ol>
    <li class="toc-item"><a href="#ch1">Lorem Ipsum Dolor</a></li>
    <li class="toc-item"><a href="#ch2">Cras Mattis Consectetur</a></li>
    <li class="toc-item"><a href="#ch3">Donec Ullamcorper Nulla</a></li>
  </ol>
</nav>

`;
const coverEn = `<!-- Cover -->
<section class="cover">
  <h1 class="cover-title">Lorem Ipsum Dolor</h1>
  <p class="cover-subtitle">A specimen book for typesetting tests</p>
  <p class="cover-author">Cicero</p>
</section>

<!-- Contents -->
<nav id="toc" class="toc">
  <h1 class="toc-title">Contents</h1>
  <ol>
    <li class="toc-item"><a href="#ch1">Lorem Ipsum Dolor</a></li>
    <li class="toc-item"><a href="#ch2">Cras Mattis Consectetur</a></li>
    <li class="toc-item"><a href="#ch3">Donec Ullamcorper Nulla</a></li>
  </ol>
</nav>

`;

fs.writeFileSync(path.join(dir, 'book.md'), coverZh + lorem);
fs.writeFileSync(path.join(dir, 'book-en.md'), coverEn + lorem);
console.log('generated samples/book.md, samples/book-en.md');

const res = spawnSync('pandoc', [path.join(dir, 'lorem-ipsum.md'), '-o', path.join(dir, 'lorem-ipsum.docx')], { stdio: 'inherit' });
if (res.status !== 0) {
  console.error('pandoc 生成 lorem-ipsum.docx 失败（可跳过，仅影响 Word 测试稿）');
  process.exit(res.status ?? 1);
}
console.log('generated samples/lorem-ipsum.docx');
