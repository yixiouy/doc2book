// 把根目录的主题/预设/字体同步到 site/（改了 theme*.css 后跑一次：npm run sync:site）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const copy = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  console.log('copied', path.relative(root, to));
};

for (const f of ['theme.css', 'theme-en.css', 'theme-paper.css']) copy(path.join(root, 'themes', f), path.join(site, 'themes', f));
for (const f of fs.readdirSync(path.join(root, 'themes', 'presets'))) copy(path.join(root, 'themes', 'presets', f), path.join(site, 'themes', 'presets', f));
for (const f of ['NotoSerifSC-VF.ttf', 'NotoSansSC-VF.ttf', 'OFL-NotoSerifSC.txt', 'OFL-NotoSansSC.txt']) {
  const dst = path.join(site, 'fonts', f);
  if (!fs.existsSync(dst)) copy(path.join(root, 'fonts', f), dst);
}
for (const [from, to] of [['LICENSE', 'LICENSE.txt'], ['THIRD_PARTY_NOTICES.md', 'THIRD_PARTY_NOTICES.md']]) {
  copy(path.join(root, from), path.join(site, to));
}
console.log('site synced.');
