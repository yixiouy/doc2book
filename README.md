# doc2book

把 Markdown / Word 文档排成**纸质书版式**的 PDF（University Press 风格，参考 MIT Press 与香港中文大学出版社）。底层 Vivliostyle CLI（CSS Paged Media），本机已验证可跑。

## 目录结构

```
doc2book/
├─ themes/                主题与开本/期刊预设
│  ├─ theme.css           Book 中文（6×9 默认）
│  ├─ theme-en.css        English 覆盖
│  ├─ theme-paper.css     Paper 论文阅读版
│  └─ presets/            a5.css / b5.css / paper-a.css / paper-b.css
├─ samples/               样例源稿（book.md / book-en.md / paper.md / lorem-ipsum.md + .docx 通用测试稿）
├─ fonts/                 随项目携带的 Noto Serif/Sans SC 可变字体
├─ scripts/               build.mjs / build-samples.mjs / word2book.mjs / ui.mjs / serve-site.mjs / sync-site.mjs
├─ site/                  纯前端静态站（index.html / app.js / themes / vendor / fonts）
├─ out/                   构建出的 PDF（book.pdf / book-en.pdf / paper.pdf）
├─ docs/                  放你自己的 docx/md（已 gitignore）
├─ LICENSE                AGPL-3.0（因嵌入 AGPL 的 Vivliostyle Viewer）
├─ THIRD_PARTY_NOTICES.md 第三方组件与字体许可说明
├─ .github/workflows/     GitHub Pages 自动部署（site/）
└─ .gitignore
```

## 版式规格（当前）

| 项目 | 取值 |
|---|---|
| 开本 | 6in × 9in（152.4mm × 228.6mm） |
| 页边距 | 天头 24mm / 地脚 22mm / **订口（内侧）21mm** / 切口（外侧）20mm；左右页镜像 |
| 正文 | Noto Serif SC，10pt / 行高 1.72，两端对齐，首行缩进 2em，无段间距；每行约 31 字 |
| 标题 | 思源黑体（Noto Sans SC）：章 18pt Medium，节 11.5pt Semibold，小节 10pt Semibold |
| 章首页 | 章从右页（奇数页）起，自动补空白页；章题距页顶约 28mm，正文约 52mm 起；**不显示页眉**（地脚页码保留） |
| 页眉 | 8pt 思源黑体 Medium：右页内侧（左）= 章名，左页内侧（右）= 书名；**每章第一页不显示** |
| 页码 | 地脚外侧，8.5pt 思源黑体 Medium：右页**右下角**、左页镜像到**左下角**；封面/目录/空白页不印；文档连续计数（封面=1、目录=2、第一章=3……） |
| 目录 | 无点线；章号单列一行（11pt 灰黑体 Semibold），标题与页码紧随其后；标题「目录」右对齐 18pt；目录页无页眉页码 |
| 脚注 | 落所在页页底，上标数字 + 页底短分隔线（vfm gcpm 模式） |
| 引文 | 两侧缩进 2em、9.6pt、无竖线 |
| 封面 | 纯文字扉页：书名 26pt 居中上三分之一、副标题、作者近底部 |
| 空白页 | 章节右页起自动补的空白页不印任何东西 |

## 通用测试文件

`samples/lorem-ipsum.md` 是唯一内容源（Lorem Ipsum，含一级/二级/三级标题、项目符号与编号列表、嵌套列表、表格、引用块和脚注，第二章特意加长）。`npm run samples` 会由它生成：

- `samples/lorem-ipsum.docx`：纯测试稿，可直接拖进静态网页或 `npm run ui`
- `samples/book.md`、`samples/book-en.md`：加上中文/英文封面与目录 HTML，供 `npm run build` / `build:en` 生成书籍 PDF

改 Lorem 内容只需改 `samples/lorem-ipsum.md`，再跑一次 `npm run samples`（依赖 pandoc），不要直接手改生成出来的 book 文件。

## 示例：中英两本 Lorem Ipsum 样例

| 命令 | 源文件 | 输出 | 主题 | 页数 |
|---|---|---|---|---|
| `npm run build` / `npm run preview` | `samples/book.md`（中文封面/目录 + Lorem Ipsum 正文） | `out/book.pdf` | `themes/theme.css` | 11 页 |
| `npm run build:en` / `npm run preview:en` | `samples/book-en.md`（英文封面/目录 + Lorem Ipsum 正文） | `out/book-en.pdf` | `themes/theme.css` + `themes/theme-en.css` | 9 页 |
| `npm run build:paper` / `npm run preview:paper` | `samples/paper.md`（论文样例） | `out/paper.pdf` | `themes/theme-paper.css` | 3 页 |

两本样例正文均为 Lorem Ipsum，覆盖一级/二级/三级标题（章 `#` / 节 `##` / 小节 `###`）、有序/无序/嵌套列表、表格、块引文、脚注（页底）；第二章特意加长，中文版约 5 页、英文版约 4 页，其余章节 1–2 页。`samples/lorem-ipsum.md` / `.docx` 是不带封面目录的纯测试稿，可直接拖进网页或 `npm run ui`。英文主题 `themes/theme-en.css` 在 `themes/theme.css` 之后加载（对照 MIT Press《The Constitution of Algorithms》实测：正文 9pt/行距 14pt/两端对齐/缩进 1.33em/满行 72–75 字符）：正文 **9.5pt / 行高 1.5 / 首行缩进 1.3em / 两端对齐 / 关闭自动断词（hyphens: manual）**；章标题 14pt、节标题 11pt；目录 9.5pt。拉丁正文用系统 **Palatino Linotype**（弯引号、撇号是比例宽度，不会像 Noto Serif SC 那样全角撑开空格），英文标题默认 **Gill Sans MT**（接近 MIT Press 的 Stone Sans 标题气质），中文标题默认 **Noto Sans SC**；两者可分别选择，组合成「西文字体 + 中文字体」字体栈。西文字体只按名称引用系统字体，不随仓库分发。

## 静态网页（纯前端，GitHub Pages 可部署）

`site/` 是完全在浏览器里运行的静态站（无后端）：

```bash
npm run site        # 本地起服务（127.0.0.1:4180）并打开页面
npm run sync:site   # 改了根目录 theme*.css / presets 后同步到 site/themes
```

功能：拖入 `.docx`（mammoth.js）或 `.md`（marked）→ 主题下拉（书 · 6×9 / A5 / B5（英文 Book）；论文 · 阅读版 / 经典期刊风 / 现代期刊风（英文 Paper），均 A4 单栏）→ 语言（中/英）、脚注方式（页底脚注 / 文末尾注）→ 界面语言切换（右上角 中文 / EN，整页文案实时切换）→ 开关（封面、目录、目录包含二级标题、页眉、页码）+ 页眉内容（默认奇偶页都用章名，可切偶数页主标题 / 奇数页章名、奇偶页都用主标题；仅关闭封面时主标题相关选项禁用并回退章名；主标题留空时按约定用文件名作主标题，页眉仍可显示主标题）+ 对齐方式（两端对齐 / 左对齐）+ 自动断词（关闭 / 开启英文断词）→ 字体按「正文 / 标题 / 引文」三项组织，每项都是「中文字体 + 西文字体」双选并各带自定义输入框（引文的两个下拉首项为「与正文相同」）；三项共用「中文字体覆盖西文字形」复选框控制优先级 → 侧边栏可点右上角 ‹ 收起为窄条，再点 › 展开（状态记入 localStorage）→ 导出 PDF 时默认文件名取「作者 - 主标题」，无作者则为主标题（Paper 主题只用标题）；导出 Markdown 使用同名 .md（非法字符替换为下划线）→ 字号 / 行高 / 缩进 / 标题字号 / 四边距 → 导出前有「自动预览」复选框与「手动预览」按钮：关闭自动预览后改参数不会立即重排，状态栏提示待更新且暂时禁用导出，点「手动预览」应用（保留当前页码）后再导出；→ Vivliostyle Viewer 实时预览（改参数保留当前页码）→ 导出 PDF（浏览器打印）或导出 Markdown（脚注会写成 `[^1]` 形式，改完可再拖回来）。字体、标题字重、引用字体等参数在侧边栏折叠分组里。

- 目录：书版可选「目录包含二级标题」，勾选后自动给各章 `h2` 加锚点并在目录中生成缩进子条目（带自动页码）；关闭目录时该选项禁用。
- 界面语言：面板右上角可切换 中文 / English，所有标签、选项、提示与状态文案实时翻译，选择记入 localStorage。
- 主/副标题：书版有主标题与副标题两个输入框；封面分别排主标题（大）与副标题（小），页眉只取主标题（`.cover-title` 的 `string-set: book-title`），副标题不进页眉。
- 页眉：默认奇偶页都用章名；可切换偶数页主标题 / 奇数页章名，或奇偶页都用主标题（主标题留空时用文件名作主标题；关闭封面时回退章名）；书版用命名页分组 `section.chapter { page: body }` + `@page :nth(1 of body)` 让**每个章首页不显示页眉**（单 HTML 文档也生效，Vivliostyle.js 2.39+ 的 page groups）。
- 尾注：book 主题选「文末尾注」时，脚注会集中到最后一页独立的「注释 / Notes」页（与章同样右页起、首页无页眉）。
- Word 标题识别：mammoth 两遍转换——第一遍收集 `Unrecognised paragraph style` 警告，第二遍自动把匹配 `Heading N` / `标题 N` / `N级标题` 的样式映射成 hN，`Quote/引用/摘录` 映射成 blockquote；仍识别不到 h1 时状态栏会提示。若 Word 里只是手动加粗放大而没用标题样式，需导出 Markdown 手动加 `#`。
- 脚注：mammoth 输出的脚注转成 `<span class="footnote">` 交给 Vivliostyle 排成页底脚注，或保留为文末尾注（`.endnotes`）。书版尾注会集中到独立一页，标题「注释 / Notes」，与章同样右页起、首页无页眉，并自动加入目录（带页码）。论文版尾注前也会加一行「注释 / Notes」标题。
- 字体：正文字体、标题字体、引用字体（块引文）三个下拉，各带一个自定义字体输入框（直接填系统字体名或完整 CSS font-family 覆盖）；另可调标题字重。侧边栏按「文件 / 版式 / 字体 / 字号与间距 / 页边距」折叠分组。
- Word 标题识别：用 JSZip 预处理 docx，读 `styles.xml` 的 `outlineLvl`（大纲级别，含 `basedOn` 继承）、样式名（标题 N / N级标题）和段落直接的 `w:outlineLvl`，把命中的段落统一改写成合成 styleId（兼容数字 styleId 如 "1"/"2"）再交给 mammoth，因此中文 Word/WPS 的二级、三级标题也能识别成 h1–h6；仍无 h1 时状态栏提示。
- 表格：默认完整网格（外框 0.75pt、内线 0.4pt、表头浅底、隔行浅底、等宽数字、表格宽度自适应并居中、外框内线色差收敛），支持 Markdown/Word 的列对齐（`align` 属性或内联 `text-align`），单元格垂直居中、行不跨页断开、表头跨页重复。
- 长内容溢出：标题、正文、脚注、尾注、目录、表格统一加 `overflow-wrap: anywhere` / `word-break: break-word`，长英文单词与长 URL 会在版心内折行，不撑破页面。
- 导出 PDF 走浏览器打印：目标选“另存为 PDF”，**边距选“默认”**并取消“页眉和页脚”。浏览器打印无法由页面强制，想要零设置直出用本地版 `npm run ui`（Vivliostyle CLI）。
- 已知差异：单文档模式下纸版与书版共用一份 HTML；docx 的复杂域/文本框会丢失；paper 主题把第一个 h1 当论文标题、后续 h1 按节标题处理。
- 发布到 GitHub Pages 前：把 `site/` 作为站点根（或改名 docs/），加 AGPL-3.0 LICENSE（嵌入 AGPL 的 Viewer），并按 `.workbuddy/memory/MEMORY.md` 清理用户隐私过程文件。

## Word → PDF（本地 HTML 界面，推荐）

双击根目录的 `word2pdf.bat`（或 `npm run ui`）：
脚本 `scripts/ui.mjs` 启动一个本地服务（127.0.0.1:4173）并自动打开浏览器页面，把 `.docx` 拖进去，填书名/作者（可空）、选语言，点「转换并预览」即可；页面内嵌 PDF 预览，可新标签打开/下载，底部列出 `out/` 里已有 PDF。服务只监听本机回环地址，Ctrl+C 结束。

命令行等价：`node scripts/word2book.mjs 你的.docx --title=书名 --author=作者 [--en]`

转换流程（`scripts/word2book.mjs`）：pandoc 把 docx 转 GFM Markdown（图片抽到 `assets/`）→ 若最小标题级别不是 `#` 自动整体上移一级 → 把一个文档拆成「封面 + 目录 + 各章」→ 目录章号从「第一章 / Chapter 1」前缀自动拆出 → 脚注定义从文末按引用所在章重新分配（否则拆章后跨文档失效）→ 写 `books/<文件名>.book.md` 并调用 `buildBook()` 输出 `out/<文件名>.pdf`。生成的 `books/*.book.md` 可手工编辑后再跑一次构建脚本。

Word 文件要求：只支持 `.docx`（.doc 先另存）；章节标题请用 Word 的「标题 1」样式（节用「标题 2」等）；图片会被提取到 `assets/media/`，构建时自动改写为正确相对路径 `../../assets/...`。

## 主题、开本预设与变量

主题全部参数集中在 `themes/theme.css` 的 `:root` 变量里（`--page-size`、`--margin-top/bottom/inner/outer`、`--body-font-size`、`--body-line-height`、`--para-indent`、`--h1-size`、`--h2-size`、`--header-size`、`--folio-size`、`--cover-*`、`--toc-*`、`--footnote-size` 等）。覆盖变量即可换版式，不需要改规则：

| 主题/预设 | 文件 | 说明 |
|---|---|---|
| Book（默认） | `themes/theme.css` | 6×9 大学社风格，中文 |
| English 覆盖 | `themes/theme-en.css` | 9.5pt/1.5、Palatino 拉丁、无自动断词 |
| 开本 A5 | `themes/presets/a5.css` | 148×210mm（已实测生效） |
| 开本 B5 | `themes/presets/b5.css` | 176×250mm |
| Paper（论文阅读版） | `themes/theme-paper.css` | A4 单栏、题名块（作者/单位/摘要/关键词）、首页无页眉页码、其余页眉居中短题、地脚居中页码、脚注页底 |

用法：主题列表按顺序加载，后面的覆盖前面的，例如 `themes: ['themes/theme.css', 'themes/presets/a5.css']` 或 `themes: ['themes/theme.css', 'themes/theme-en.css']`。构建脚本已内置 `zh` / `en` / `paper` 三个 profile（`npm run build:paper` 输出 `out/paper.pdf`，论文不拆章）。**开本由 CSS 变量控制**，`vivliostyle.config.js` 里不再写 `size`（否则会覆盖变量）。官方主题（`@vivliostyle/theme-academic` 等）可在本地用 `vivliostyle build --theme @vivliostyle/theme-academic` 直接试，网页版后续再接入。

## 日常三步

1. 编辑 `samples/book.md`（或英文 `samples/book-en.md`；`# 第X章` 分隔章节）
2. `npm run build`（英文：`npm run build:en`）
3. 打开 `out/book.pdf`（英文：`out/book-en.pdf`）

实时预览分页：`npm run preview` / `npm run preview:en`。

`npm run build` 背后是 `scripts/build.mjs`：内置 `zh`、`en` 两个 profile（源文件 / 标题 / 语言 / 主题列表 / 输出名），把源文件按行首 `# ` 自动拆成 `.build/<profile>/front.md`（封面+目录）与 `ch1.md`、`ch2.md`…（每章一个独立 manuscript），并把目录里的 `href="#ch1"` 自动改写为跨文档链接 `./ch1.html#ch1`，再调用 Vivliostyle 合成 `out/book.pdf`。`.build/` 是中间产物，可随时删。新增第三本书：在 `scripts/build.mjs` 的 `PROFILES` 里加一项即可。

## 为什么拆章 / 章首页为什么能没页眉

Vivliostyle 的 `@page :nth(1)` 指「**每份稿件文件**的第一页」。单文件时只有第 1 页（封面）命中；拆成多个 manuscript 后，每章第一页都命中，于是 `themes/theme.css` 里：

```css
@page :nth(1) { @top-left { content: none; } @top-center { content: none; } @top-right { content: none; } }
```

就能让章首页不显示页眉。曾试过给 `h1` 加 `page: chapter-open` 命名页，但 CSS 规范规定命名页切换会强制分页，结果标题独占一页、正文被挤到下一页，**已废弃**。

注意：跨文档后左页页眉的书名不能用 `string(book-title)`（它定义在 front.md 的封面上，不跨文档），改用 `env(pub-title)`——即 `vivliostyle.config.js` 里的 `title` 字段。**改书名要同时改 config 的 `title`**。

如果章首页想连地脚页码一起去掉（参考书做法），在 `@page :nth(1)` 里追加：

```css
  @bottom-left { content: none; }
  @bottom-right { content: none; }
```

## 接入你的文档（手动，适合先校对结构）

`docs/` 放源文件，Word 转 Markdown（往返实测保留标题 / 加粗 / 斜体 / 脚注）：

```bash
pandoc docs/xxx.docx -t gfm --wrap=none --extract-media=assets -o book.md
```

转完**校对结构**（标题 `#`/`##`、空行分段、脚注、图片路径），然后 `npm run build`。

引号说明：Word 中的弯引号（“ ” ‘ ’，U+201C/201D/2018/2019）经 pandoc docx→Markdown 原样保留，Vivliostyle 直接排版，PDF 里仍是弯引号（已测）。VFM/pandoc 都**不会**把直引号自动转成弯引号；若源文档是直引号，需要在 Word 自动更正或预处理。

## 书写约定

| 元素 | 写法 | 效果 |
|---|---|---|
| 封面 | `<section class="cover">` + `.cover-title` / `.cover-subtitle` / `.cover-author` | 独立扉页 |
| 目录 | `<nav id="toc" class="toc">` + `<h1 class="toc-title">` + `<ol>` 里每项 `<li class="toc-item"><span class="toc-num">第一章</span><a href="#ch1">标题</a></li>` | 跨文档链接由脚本自动改写；页码由 CSS `target-counter` 自动算 |
| 章 | `# 第一章 标题 {#ch1}` | 另起右页、无页眉、页眉后续显示章名 |
| 节 | `##` / `###` / `####` | 三级节标题 |
| 脚注 | `[^1]` + `[^1]: 内容` | 页底脚注 |
| 引用 | `> …` | 缩进引文 |
| 场景分隔 | `---` | 居中三点 |

**注意**：

- 目录条目**手写**（新增章补一行 `li`），`href="#章id"` 写同文档形式即可，构建脚本会处理；页码不用管。
- 目录里的章号与标题分开写（仿中大社式样）；不分也可以，删掉 `<span class="toc-num">` 即可。
- `[[toc]]` 自动目录在本组合下不生效（实测），别用。

## 字体（重点）

项目 `fonts/` 携带两份可变字体（共 43MB），用 `@font-face` 加载：

- `fonts/NotoSerifSC-VF.ttf`（25MB）→ 正文/目录条目/脚注，`--serif`
- `fonts/NotoSansSC-VF.ttf`（17.8MB）→ 标题/页眉/页码，`--sans`

为什么不用系统字体名：直接写 `"Noto Serif SC"` 时，Chrome 对可变字体的加粗/斜体实例化会失败并回退到 `NSimSun`。用 `@font-face` 声明字重范围后，粗体/斜体全部由 VF 正确输出，**换机器渲染结果一致**。行内代码字体栈末尾也挂了 `var(--serif)`，避免代码里的汉字落回系统宋体（已验证 PDF 内无 SimSun/NSimSun）。

## 配置（vivliostyle.config.js）

| 字段 | 说明 |
|---|---|
| `title` / `author` / `language` | PDF 元数据；`title` 同时是左页页眉书名（`env(pub-title)`），**改名必须同步** |
| `size` | `'152.4mm,228.6mm'`（6×9）；可换 A5 = `'148mm,210mm'` 等 |
| `theme` | `./theme.css` |
| `entry` | 会被脚本覆盖为拆好的多文件入口 |
| `vfm.footnote: 'gcpm'` | 脚注落页底；默认 `pandoc` 模式是章末尾注 |
| `executableBrowser` | 本机 Chrome 路径（不下载 Chromium）；换机器要改 |

## 主题与官方 preset

官方主题（`@vivliostyle/theme-gutenberg`、`-academic`、`-bunko`）已装仅作参考，未套用。`themes/theme.css` 按 MIT Press / 香港中文大学出版社两本 OA 书实测参数手写。三个官方包留在 `devDependencies`，不用可删。

## 已知限制

- **页码不能从第一章重新起算为 1**：Vivliostyle 的 `counter-reset: page` 在元素上只影响目录 `target-counter` 不影响页眉页码（实测会把目录页码算成 0），已放弃重置。当前封面=1（不印）、目录=2（不印）、正文从 3 连续。
- 空白页（`:blank`）不印任何内容。
- `@page toc` 命名页选择器不能带 `:left/:right` 伪类（组合写法失效），目录页规则单写 `@page toc`。
- 自动目录（VFM `[[toc]]`）未生效。
- 拆章按行首 `# ` 切分，代码块内出现行首 `# ` 会被误切（当前样例没有此情况）。

## 开源许可

- 项目整体以 **AGPL-3.0-only** 发布，见根目录 `LICENSE`。原因：静态网页嵌入了 AGPL-3.0 的 Vivliostyle Viewer；完整源码即本仓库。
- 字体 `Noto Serif SC` / `Noto Sans SC` 为 **SIL OFL 1.1**，许可文本在 `fonts/OFL-NotoSerifSC.txt`、`fonts/OFL-NotoSansSC.txt`（会同步到 `site/fonts/`）。
- 第三方组件清单见 `THIRD_PARTY_NOTICES.md`。

## 部署到 GitHub Pages

仓库已配置好 `.github/workflows/pages.yml`：推送到 `main` 后，Actions 会执行 `node scripts/sync-site.mjs`（同步主题、字体、许可证到 `site/`），再把 `site/` 作为 Pages 静态站点发布。

1. 在 GitHub 新建仓库并推送本工程（不要提交 `node_modules/`、`site/fonts/`、`docs/` 里的私人文件、`.workbuddy/`；`.gitignore` 已处理）。
2. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 推送 `main` 或手动运行 workflow 即发布；站点地址在 Actions 部署步骤里显示。

本地预览：`npm run site` 会先自动同步主题/字体/许可证再启动本地服务（`site/fonts/` 不提交仓库，由同步脚本生成）。

## 环境

- Node 22（本机），Vivliostyle CLI 11.6.1，Chrome 159
- `node_modules` 约 240MB；`fonts/` 43MB；`out/book.pdf` 约 2MB（11 页样例）
