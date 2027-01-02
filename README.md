# doc2book

[中文](#中文) · [English](#english) · [预览 / Preview](#preview)

## <a id="preview"></a>预览 / Preview

输入是一份 `.docx` 或 `.md` 文档，输出是套用书籍或论文主题排好版的 PDF（网页版也可以导出 Markdown）。Input: a `.docx` or `.md` document. Output: a PDF typeset in a book or paper theme (the web version can also export Markdown).

以下截图取自英文书样例 PDF（`out/book-en.pdf`）：封面与第二章首页。中文书样例内容相同，只是按中文主题排版。

| 封面 Cover                                             | 第二章 Chapter 2                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| ![English book cover](screenshots/book-en-cover.png) | ![English book chapter 2 opening](screenshots/book-en-chapter.png) |

## 中文

把 Markdown / Word 文档排成学术书籍或论文风格的 PDF。

这个项目源于个人需求。我在修改文章时发现，排版格式会影响我对文字的理解。同一段内容放进一本书、一篇论文，或者只是一个没有仔细排版的docx里读，我的感受都会有些略微不同。所以做了这个工具，把文档转成接近印刷书籍的样式，方便自己阅读。

项目有两种用法：

- **网页版**（[在线版](https://yixiouy.github.io/doc2book/)）：拖入 `.docx` / `.md`，选主题、调字体和版面，实时预览，导出 PDF。
- **本地版**：用命令行构建，或打开本地界面把 Word 转成 PDF，排版还原度最高。

### 网页版

在线版：<https://yixiouy.github.io/doc2book/>

也可以在本地运行：

```bash
npm install
npm run site
```

会自动在浏览器打开 `http://127.0.0.1:4180/`。可以直接拖入 `samples/lorem-ipsum.docx` 试用。

主要功能：

- **主题**：书（6×9 / A5 / B5）和论文（阅读版 / 经典期刊风 / 现代期刊风，A4 单栏）。
- **版式**：文档语言（中文 / English）、脚注方式（页底脚注 / 文末尾注）、封面、目录、目录是否包含二级标题、页眉、页码、页眉内容、对齐方式、英文自动断词。
- **字体**：正文、标题、引文各自选择中文字体和西文字体，也可以直接填自定义字体名；可以用「中文字体覆盖西文字形」切换中英文字体的优先顺序。
- **排版参数**：字号、行高、首行缩进、标题字号、标题字重、页边距。
- **预览与导出**：实时预览并保留当前页码；支持「自动预览 / 手动预览」；可导出 PDF 或导出 Markdown（脚注会写成 `[^1]`，方便继续修改）。
- **界面**：中英文切换；侧边栏可折叠、可收起，状态会记住。

**导出 PDF 用的是浏览器打印**：纸张大小不用选——每个主题已经用 CSS 声明了纸的尺寸，Chrome / Edge 的打印对话框会自动采用并锁定纸张选项。在打印对话框里选「另存为 PDF」，**边距选「默认」并取消「页眉和页脚」**，否则会多出浏览器加的字样。默认文件名是「作者 - 主标题」（没有作者时只用主标题）。如果不想每次设置打印参数，用下面的本地版。

### 本地版

本地界面适合把 Word 直接转成 PDF：

```bash
npm run ui
```

也可以双击根目录的 `word2pdf.bat`。打开后拖入 `.docx`，填书名和作者即可。命令行等价写法：

```bash
node scripts/word2book.mjs "你的.docx" --title="书名" --author="作者"
```

用命令行构建样例书和论文：

```bash
npm run build        # 中文书 → out/book.pdf
npm run build:en     # 英文书 → out/book-en.pdf
npm run build:paper  # 论文 → out/paper.pdf
```

样例内容来自 `samples/lorem-ipsum.md`。改了它以后运行 `npm run samples`，会重新生成 `samples/lorem-ipsum.docx` 以及用于构建的 `samples/book.md`、`samples/book-en.md`。

本地版需要 Node、本机 Chrome 和 pandoc（Word 转 Markdown 会用到）；`npm install` 会装好其他依赖。

### 主题与字体

| 主题          | 说明                             |
| ----------- | ------------------------------ |
| 书 · 6×9（默认） | 学术书籍开本，中文排版为 10pt 宋体 / 行高 1.72 |
| 书 · A5 / B5 | 同样式换开本                         |
| 论文 · 阅读版    | A4 单栏，偏阅读的宽松版式                 |
| 论文 · 经典期刊风  | A4 单栏，衬线标题居中、摘要两侧缩进            |
| 论文 · 现代期刊风  | A4 单栏，无衬线标题左对齐、摘要通栏浅底          |

中文默认正文用思源宋体（Noto Serif SC）、标题用思源黑体（Noto Sans SC），字体随项目携带；英文正文默认 Palatino Linotype，标题默认 Gill Sans MT，引用系统自带字体，不随项目分发。中文和西文字体可以分别选择，双语标题、双语正文可以各用各的字体。

### Word 文档注意事项

- 只支持 `.docx`，`.doc` 需要先在 Word 里另存为 `.docx`。
- 章节和小节请用 Word 的「标题 1 / 2 / 3」样式，或者给段落设置大纲级别；只是手动加粗放大不会被识别成标题。这种情况可以先导出 Markdown，手动加上 `#` 标题再拖回来。
- 引用块可以给段落套 Word 的「引用 / Intense Quote」样式；没有样式标记的引用可以导出 Markdown 后自己加 `>`。
- 复杂域、文本框、公式等 Word 特有内容可能丢失；图片会被提取并保留。
- 网页版在浏览器里直接解析，本地版通过 pandoc 转换，细节表现会有差别；要求高时用本地版。

### 项目结构

```
doc2book/
├─ themes/     主题与开本 / 期刊风格预设
├─ samples/    样例与 Lorem Ipsum 测试稿
├─ scripts/    构建、Word 转换、网页服务等脚本
├─ site/       纯前端网页
├─ fonts/      随项目携带的中文字体与许可
├─ docs/       放你自己的文档（不提交）
├─ out/        构建出的 PDF
├─ screenshots/ README 截图
└─ LICENSE / THIRD_PARTY_NOTICES.md
```

### 已知限制

- 页码从封面开始连续计数（封面 = 1、目录 = 2、正文从 3 起），不能把正文重新从 1 开始编号。
- 网页版导出 PDF 依赖浏览器打印，需要按上面说的设置打印参数；网页版不能直接调用本地 CLI。
- 用命令行改书名时，要同时改 `scripts/build.mjs` 里的标题，页眉和 PDF 元数据才会同步。
- 拆章按行首 `# ` 判断，代码块里如果出现行首 `# ` 会被误拆分（当前样例没有这种情况）。

### 许可

项目整体以 **AGPL-3.0-only** 开源，见 `LICENSE`。原因是网页里嵌入了 AGPL-3.0 的 Vivliostyle Viewer，完整源码即本仓库。

字体 Noto Serif SC / Noto Sans SC 使用 SIL OFL 1.1，许可文本在 `fonts/OFL-NotoSerifSC.txt`、`fonts/OFL-NotoSansSC.txt`。其他第三方组件见 `THIRD_PARTY_NOTICES.md`。

### 部署到 GitHub Pages

仓库带有 `.github/workflows/pages.yml`。在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**，之后推送到 `main` 就会自动把 `site/` 发布成 Pages 站点。

本地预览用 `npm run site`，它会先同步主题、字体和许可证到 `site/`，再启动本地服务。

---

## English

Turn Markdown / Word documents into PDFs formatted like an academic book or paper.

This project started from a personal need. While revising my own writing, I noticed that layout and typography shape how I read and understand a text. The same passage feels slightly different when read as a book, as a paper, or as a carelessly formatted .docx. So I built this tool to turn documents into something close to a printed book, for my own reading.

There are two ways to use it:

- **Web version** ([online](https://yixiouy.github.io/doc2book/)): drop in a `.docx` / `.md`, choose a theme, adjust fonts and layout, preview in real time, and export a PDF.
- **Local version**: build from the command line, or open a local interface to convert Word to PDF, with the highest typographic fidelity.

### Web version

Online version: <https://yixiouy.github.io/doc2book/>

Or run it locally:

```bash
npm install
npm run site
```

The page opens automatically at `http://127.0.0.1:4180/`. You can drop in `samples/lorem-ipsum.docx` to try it out.

Main features:

- **Themes**: Book (6×9 / A5 / B5) and Paper (Reading edition / Classic journal style / Modern journal style, single-column A4).
- **Layout**: document language (Chinese / English), footnote style (footnotes at page bottom / endnotes at the end), cover, table of contents, include level-2 headings in the TOC, header, page numbers, header content, alignment, English hyphenation.
- **Fonts**: choose separate Chinese and Latin fonts for body text, headings, and quotes, or type a custom font name; the “CJK font overrides Latin glyphs” option switches which font takes priority.
- **Parameters**: font size, line height, first-line indent, heading size, heading weight, and margins.
- **Preview and export**: real-time preview that keeps the current page; auto-preview and manual-preview modes; export PDF or export Markdown (footnotes become `[^1]` so you can keep editing).
- **Interface**: Chinese / English UI switch; collapsible sections and a sidebar you can hide; the state is remembered.

**PDF export uses browser printing**: you don't need to pick a paper size — each theme declares the sheet size in CSS, and Chrome / Edge adopt and lock it automatically in the print dialog. In the print dialog choose “Save as PDF”, **set margins to “Default” and turn off “Headers and footers”**, otherwise the browser adds its own text. The default filename is “Author - Main title” (just the main title when there is no author). If you would rather avoid setting print options every time, use the local version below.

### Local version

The local interface is meant for converting Word files directly to PDF:

```bash
npm run ui
```

You can also double-click `word2pdf.bat` in the project root. Drop in a `.docx`, fill in the title and author, and you are done. The equivalent command is:

```bash
node scripts/word2book.mjs "your.docx" --title="Title" --author="Author"
```

Build the sample book and paper from the command line:

```bash
npm run build        # Chinese book → out/book.pdf
npm run build:en     # English book → out/book-en.pdf
npm run build:paper  # Paper → out/paper.pdf
```

The sample content comes from `samples/lorem-ipsum.md`. After editing it, run `npm run samples` to regenerate `samples/lorem-ipsum.docx` and the build sources `samples/book.md` and `samples/book-en.md`.

The local version needs Node, Chrome on your machine, and pandoc (used for Word to Markdown); `npm install` installs the other dependencies.

### Themes and fonts

| Theme                         | Description                                                                 |
| ----------------------------- | --------------------------------------------------------------------------- |
| Book · 6×9 (default)          | Academic book trim size; Chinese body text is 10pt serif / 1.72 line height |
| Book · A5 / B5                | Same style, different trim sizes                                            |
| Paper · Reading edition       | Single-column A4, a looser layout for reading                               |
| Paper · Classic journal style | Single-column A4, centered serif title, indented abstract                   |
| Paper · Modern journal style  | Single-column A4, left-aligned sans title, full-width tinted abstract       |

Chinese body text defaults to Noto Serif SC and headings to Noto Sans SC; these fonts ship with the project. English body text defaults to Palatino Linotype and headings to Gill Sans MT, which are system fonts and are not redistributed. Chinese and Latin fonts can be chosen separately, so bilingual titles and bilingual body text can each use their own font.

### Notes on Word documents

- Only `.docx` is supported; save `.doc` as `.docx` in Word first.
- Use Word’s “Heading 1 / 2 / 3” styles for chapters and sections, or set an outline level on paragraphs; text that is merely bold and enlarged will not be recognized as a heading. In that case, export Markdown, add `#` headings manually, and drop it back in.
- For block quotes, apply Word’s “Quote / Intense Quote” style; unmarked quotes can be edited in exported Markdown by adding `>`.
- Complex fields, text boxes, equations, and other Word-specific content may be lost; images are extracted and kept.
- The web version parses files directly in the browser while the local version converts through pandoc, so small details can differ; use the local version when fidelity matters.

### Project structure

```
doc2book/
├─ themes/     Themes and trim / journal-style presets
├─ samples/    Samples and the Lorem Ipsum test file
├─ scripts/    Build, Word conversion, and web server scripts
├─ site/       Pure front-end web app
├─ fonts/      Bundled Chinese fonts and licenses
├─ docs/       Put your own documents here (not committed)
├─ out/        Built PDFs
├─ screenshots/ README screenshots
└─ LICENSE / THIRD_PARTY_NOTICES.md
```


### Known limitations

- Page numbering runs continuously from the cover (cover = 1, contents = 2, body starts at 3); the body cannot be restarted at 1.
- PDF export in the web version relies on browser printing and the print settings mentioned above; the web version cannot call the local CLI directly.
- When changing the book title for CLI builds, also update the title in `scripts/build.mjs` so the header and PDF metadata stay in sync.
- Chapters are split on `# ` at the start of a line; a code block containing `# ` at the start of a line would be split incorrectly (the current samples do not have this case).

### License

The project is released under **AGPL-3.0-only**; see `LICENSE`. This is because the web app embeds the AGPL-3.0 Vivliostyle Viewer, and the complete source is this repository.

The Noto Serif SC / Noto Sans SC fonts are under SIL OFL 1.1; the license texts are in `fonts/OFL-NotoSerifSC.txt` and `fonts/OFL-NotoSansSC.txt`. See `THIRD_PARTY_NOTICES.md` for other third-party components.

### Deploying to GitHub Pages

The repository includes `.github/workflows/pages.yml`. In the GitHub repository, set **Settings → Pages → Source** to **GitHub Actions**; after that, pushing to `main` automatically publishes `site/` as a Pages site.

For local preview run `npm run site`; it syncs themes, fonts, and licenses into `site/` before starting the local server.
