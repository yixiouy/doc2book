// Vivliostyle CLI 配置：把 Markdown 排成书的 PDF
// 用法: npx vivliostyle build
module.exports = {
  title: 'Lorem Ipsum Dolor',
  author: 'Cicero',
  language: 'zh-CN',
  theme: './themes/theme.css',
  // 脚注使用 CSS GCPM 模式：落在所在页的页底，而不是章末
  vfm: { footnote: 'gcpm' },
  // 章节源文件，按顺序拼接
  entry: ['./samples/book.md'],
  output: [{ path: './out/book.pdf', format: 'pdf' }],
  // 用本机 Chrome 渲染，避免下载 Chromium
  // 本机 Chrome 路径；换机器可用环境变量 VIVLIOSTYLE_BROWSER 覆盖，或删掉此行让 CLI 自行下载 Chromium
  executableBrowser: process.env.VIVLIOSTYLE_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
};
