/* doc2book 静态网页：docx/md -> 套主题 -> Vivliostyle Viewer 预览 -> 浏览器打印导出 PDF / 导出 Markdown */
const $ = (id) => document.getElementById(id);
const state = {
  rawHtml: '', fileName: '', fileSize: 0, docHtml: '', cssText: '', blobUrls: [], loaded: false,
  headerPref: 'chapter-chapter', uiLang: 'zh', statusKey: 'statusChooseFile', statusErr: false, statusParams: {}, pending: false,
};

/* ---------- 界面文案（中/英） ---------- */
const I18N = {
  zh: {
    pageTitle: 'doc2book · Word 排成书',
    subtitle: '把 Word / Markdown 排成书，预览后导出 PDF',
    sourceLink: '源码与说明（GitHub）↗',
    secFiles: '文件', secLayout: '版式', secFonts: '字体', secSize: '字号与间距', secMargins: '页边距',
    dropHtml: '<strong>拖入 .docx / .md</strong>，或点击选择',
    noFile: '尚未选择文件',
    selectedFile: '已选择：{name}（{size} MB）',
    themeLabel: '主题 / 开本',
    themeBook69: '书 · 6×9（默认）', themeBookA5: '书 · A5', themeBookB5: '书 · B5',
    themePaper: '论文 · 阅读版（默认）', themePaperA: '论文 · 经典期刊风（衬线标题居中）', themePaperB: '论文 · 现代期刊风（无衬线标题左对齐）',
    langLabel: '语言 / 版式', langZh: '中文', langEn: 'English',
    footnoteLabel: '脚注方式', fnFootnote: '页底脚注', fnEndnote: '文末尾注',
    titleLabel: '主标题（留空用文件名）', titlePlaceholder: '主标题',
    subtitleLabel: '副标题（可留空）', subtitlePlaceholder: '副标题',
    authorLabel: '作者（可留空）', authorPlaceholder: '作者',
    showCover: '封面', showToc: '目录', tocLevel2: '目录包含二级标题',
    showHeader: '页眉（每页标题）', showFolio: '页码',
    headerModeLabel: '页眉内容', headerModeCC: '奇偶页都用章名（默认）', headerModeBC: '偶数页主标题 / 奇数页章名', headerModeBB: '奇偶页都用主标题',
    headerHintNoCover: '已关闭封面：没有主标题可用，页眉只能使用章名。',
    bodyFontCjkLabel: '正文中文字体', bodyFontLatinLabel: '正文西文字体', headFontCjkLabel: '标题中文字体', headFontLatinLabel: '标题西文字体', quoteFontCjkLabel: '引用中文字体', quoteFontLatinLabel: '引用西文字体', headWeightLabel: '标题字重',
    cjkOverride: '中文字体覆盖西文字形', cjkOverrideHint: '默认西文字体优先：拉丁字母用西文字体，汉字用中文字体。勾选后中文字体排在前，拉丁字母也改用中文字体自带的西文字形。',
    fontNotoSerif: '思源宋体 Noto Serif SC', fontNotoSans: '思源黑体 Noto Sans SC', fontWenkai: '霞鹜文楷 LXGW WenKai',
    fontSimsun: '系统宋体 SimSun', fontKaiti: '系统楷体 KaiTi', fontPalatino: 'Palatino', fontGeorgia: 'Georgia',
    fontTimes: 'Times New Roman', fontInherit: '与正文相同',
    fontGillSans: 'Gill Sans MT', fontSegoe: 'Segoe UI', fontFranklin: 'Franklin Gothic',
    fontBaskerville: 'Baskerville Old Face', fontGaramond: 'Garamond', fontPerpetua: 'Perpetua',
    fontCentury: 'Century Schoolbook', fontCambria: 'Cambria',
    groupCjk: '中文 / CJK', groupLatin: '西文 / Latin',
    weight400: '400 常规', weight500: '500 中等', weight600: '600 半粗', weight700: '700 粗体',
    customFontPh: '或输入自定义字体名，如 Source Han Serif SC', customFontPhShort: '或输入自定义字体名',
    sizeLabel: '正文字号 (pt)', lineHeightLabel: '行高', indentLabel: '首行缩进 (em)',
    chapterTitleSizeLabel: '章标题字号 (pt)', paperTitleSizeLabel: '论文标题字号 (pt)',
    alignLabel: '对齐方式', alignJustify: '两端对齐', alignLeft: '左对齐',
    hyphenLabel: '自动断词（连字符）', hyphenOff: '关闭', hyphenOn: '开启（英文）',
    marginTop: '上 (mm)', marginBottom: '下 (mm)', marginInner: '订口 / 左 (mm)', marginOuter: '切口 / 右 (mm)',
    autoPreview: '自动预览', previewNow: '手动预览', exportPdf: '导出 PDF', exportMd: '导出 Markdown',
    statusPending: '设置有改动，点击「手动预览」后更新',
    statusChooseFile: '先选一个文件', statusParsing: '正在解析文件…', statusPreviewUpdated: '预览已更新',
    statusNoH1: '已加载，但没识别到一级标题：请确认 Word 用了“标题 1”样式或设置了大纲级别，或导出 Markdown 后手动加 #',
    statusParseFailed: '解析失败：{msg}', statusError: '出错：{msg}',
    statusPrinting: '正在调用打印：目标选“另存为 PDF”；纸张大小已按主题自动设定，无需更改；边距选“默认”，并取消“页眉和页脚”',
    statusPrintClosed: '打印对话框已关闭：若已点“保存”，PDF 已保存到所选位置；若取消了则没有生成文件',
    statusPrintFailed: '打印失败：{msg}',
    statusExported: '已导出 {name}：可手工加 > 引用、[^1] 脚注、# 标题后再拖回来排版',
    emptyHint: '← 上传 Word 或 Markdown 文件开始',
    collapseSidebar: '收起侧边栏', expandSidebar: '展开侧边栏',
    hintHtml: '导出 PDF：浏览器打印对话框里目标选“另存为 PDF”（纸张大小由主题自动决定，无需选择），<b>边距选“默认”</b>并取消“页眉和页脚”（否则会多出浏览器加的页眉页脚）。<br>Word 里的引用块：用 Word 的“引用/Intense Quote”样式会自动变成 <code>&gt; 引用</code>；没有样式的内容可点「导出 Markdown」，自己加 <code>&gt; 引用</code>、<code>[^1]</code> 脚注、<code>#</code> 标题后再拖回来。<br>标题识别：按 Word 的“标题 N”样式或段落的大纲级别（outlineLvl）自动转成 h1–h6；字体框里可直接填系统字体名覆盖下拉选择。',
    privacyNote: '文件仅在本地浏览器处理，不会上传到任何服务器；刷新或关闭页面后即丢弃。',
  },
  en: {
    pageTitle: 'doc2book · Word to book',
    subtitle: 'Typeset Word / Markdown as a book, preview, then export PDF',
    sourceLink: 'Source & docs (GitHub) ↗',
    secFiles: 'File', secLayout: 'Layout', secFonts: 'Fonts', secSize: 'Size & spacing', secMargins: 'Margins',
    dropHtml: '<strong>Drop a .docx / .md</strong>, or click to choose',
    noFile: 'No file selected',
    selectedFile: 'Selected: {name} ({size} MB)',
    themeLabel: 'Theme / format',
    themeBook69: 'Book · 6×9 (default)', themeBookA5: 'Book · A5', themeBookB5: 'Book · B5',
    themePaper: 'Paper · Reading edition (default)', themePaperA: 'Paper · Classic journal style (centered serif title)', themePaperB: 'Paper · Modern journal style (left-aligned sans title)',
    langLabel: 'Document language', langZh: 'Chinese', langEn: 'English',
    footnoteLabel: 'Footnotes', fnFootnote: 'Footnotes at page bottom', fnEndnote: 'Endnotes at the end',
    titleLabel: 'Main title (blank = filename)', titlePlaceholder: 'Main title',
    subtitleLabel: 'Subtitle (optional)', subtitlePlaceholder: 'Subtitle',
    authorLabel: 'Author (optional)', authorPlaceholder: 'Author',
    showCover: 'Cover', showToc: 'Contents', tocLevel2: 'Include level-2 headings in contents',
    showHeader: 'Running header (title on each page)', showFolio: 'Page numbers',
    headerModeLabel: 'Header content', headerModeCC: 'Chapter title on both odd and even pages (default)', headerModeBC: 'Main title on even pages / chapter title on odd pages', headerModeBB: 'Main title on both odd and even pages',
    headerHintNoCover: 'Cover is disabled: no main title is available, so the header can only use chapter titles.',
    bodyFontCjkLabel: 'Body font (Chinese)', bodyFontLatinLabel: 'Body font (Latin)', headFontCjkLabel: 'Heading font (Chinese)', headFontLatinLabel: 'Heading font (Latin)', quoteFontCjkLabel: 'Quote font (Chinese)', quoteFontLatinLabel: 'Quote font (Latin)', headWeightLabel: 'Heading weight',
    cjkOverride: 'CJK font overrides Latin glyphs', cjkOverrideHint: 'Default: Latin font first — Latin letters use the Latin font, Chinese characters use the CJK font. Checked: CJK font goes first, so Latin letters use the CJK font’s own Latin glyphs.',
    fontNotoSerif: 'Noto Serif SC', fontNotoSans: 'Noto Sans SC', fontWenkai: 'LXGW WenKai',
    fontSimsun: 'SimSun', fontKaiti: 'KaiTi', fontPalatino: 'Palatino', fontGeorgia: 'Georgia',
    fontTimes: 'Times New Roman', fontInherit: 'Same as body',
    fontGillSans: 'Gill Sans MT', fontSegoe: 'Segoe UI', fontFranklin: 'Franklin Gothic',
    fontBaskerville: 'Baskerville Old Face', fontGaramond: 'Garamond', fontPerpetua: 'Perpetua',
    fontCentury: 'Century Schoolbook', fontCambria: 'Cambria',
    groupCjk: 'Chinese / CJK', groupLatin: 'Latin',
    weight400: '400 Regular', weight500: '500 Medium', weight600: '600 Semibold', weight700: '700 Bold',
    customFontPh: 'Or type a custom font name, e.g. Source Han Serif SC', customFontPhShort: 'Or type a custom font name',
    sizeLabel: 'Body size (pt)', lineHeightLabel: 'Line height', indentLabel: 'First-line indent (em)',
    chapterTitleSizeLabel: 'Chapter title size (pt)', paperTitleSizeLabel: 'Paper title size (pt)',
    alignLabel: 'Alignment', alignJustify: 'Justified', alignLeft: 'Left aligned',
    hyphenLabel: 'Hyphenation', hyphenOff: 'Off', hyphenOn: 'On (English)',
    marginTop: 'Top (mm)', marginBottom: 'Bottom (mm)', marginInner: 'Inner / left (mm)', marginOuter: 'Outer / right (mm)',
    autoPreview: 'Auto preview', previewNow: 'Preview now', exportPdf: 'Export PDF', exportMd: 'Export Markdown',
    statusPending: 'Settings changed — click “Preview now” to update',
    statusChooseFile: 'Choose a file to start', statusParsing: 'Parsing file…', statusPreviewUpdated: 'Preview updated',
    statusNoH1: 'Loaded, but no level-1 heading was found: use Word’s “Heading 1” style or set an outline level, or export Markdown and add # manually',
    statusParseFailed: 'Parsing failed: {msg}', statusError: 'Error: {msg}',
    statusPrinting: 'Opening print dialog: choose “Save as PDF”; the paper size follows the theme automatically; set margins to “Default” and turn off “Headers and footers”',
    statusPrintClosed: 'Print dialog closed: the PDF is saved if you clicked “Save” (no file if you cancelled)',
    statusPrintFailed: 'Print failed: {msg}',
    statusExported: 'Exported {name}: edit it to add > quotes, [^1] footnotes, # headings, then drop it back',
    emptyHint: '← Upload a Word or Markdown file to start',
    collapseSidebar: 'Collapse sidebar', expandSidebar: 'Expand sidebar',
    hintHtml: 'Export PDF: in the browser print dialog choose “Save as PDF” (the paper size follows the theme automatically — no need to set it), <b>set margins to “Default”</b> and turn off “Headers and footers”.<br>Quotes from Word: paragraphs using Word’s “Quote / Intense Quote” style become <code>&gt; quotes</code>; for unmarked text click “Export Markdown”, add <code>&gt; quotes</code>, <code>[^1]</code> footnotes or <code>#</code> headings, then drop it back.<br>Heading detection: Word “Heading N” styles or paragraph outline levels (outlineLvl) become h1–h6; the font fields accept a system font name to override the dropdown.',
    privacyNote: 'Files are processed entirely in your browser and never uploaded anywhere; they are discarded when you refresh or close the page.',
  },
};

function t(key, params) {
  const dict = I18N[state.uiLang] || I18N.zh;
  let s = dict[key] !== undefined ? dict[key] : (I18N.zh[key] !== undefined ? I18N.zh[key] : key);
  if (params) s = String(s).replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? params[k] : m));
  return s;
}

const HEAD_CJK = {
  'noto-serif': '"Noto Serif SC VF", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif',
  'noto-sans': '"Noto Sans SC VF", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif',
  wenkai: '"LXGW WenKai", "LXGW WenKai TC", "KaiTi", "Noto Serif SC VF", serif',
  simsun: '"SimSun", "Songti SC", "Noto Serif SC VF", serif',
  kaiti: '"KaiTi", "Kaiti SC", "STKaiti", "Noto Serif SC VF", serif',
};
const HEAD_LATIN = {
  palatino: '"Palatino Linotype", "Palatino", "Book Antiqua", serif',
  georgia: 'Georgia, serif',
  times: '"Times New Roman", Times, serif',
  gillsans: '"Gill Sans MT", "Gill Sans", "Trebuchet MS", sans-serif',
  segoe: '"Segoe UI", "Segoe UI Semibold", sans-serif',
  franklin: '"Franklin Gothic Medium", "Franklin Gothic Book", "Arial Narrow", sans-serif',
  baskerville: '"Baskerville Old Face", "Baskerville", "Georgia", serif',
  garamond: 'Garamond, "EB Garamond", "Times New Roman", serif',
  perpetua: 'Perpetua, "Palatino Linotype", serif',
  century: '"Century Schoolbook", "Century", "Georgia", serif',
  cambria: 'Cambria, serif',
};

const BOOK_ZH = { fontSize: 10, lineHeight: 1.72, indent: 2, titleSize: 18, mt: 24, mb: 22, mi: 21, mo: 20, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-sans', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 500 };
const BOOK_EN = { fontSize: 9.5, lineHeight: 1.5, indent: 1.3, titleSize: 14, mt: 24, mb: 22, mi: 21, mo: 20, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-sans', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 600 };
const PRESETS = {
  'book-6x9': { zh: BOOK_ZH, en: BOOK_EN },
  'book-a5': {
    zh: { ...BOOK_ZH, mt: 20, mb: 20, mi: 18, mo: 16 },
    en: { ...BOOK_EN, mt: 20, mb: 20, mi: 18, mo: 16 },
  },
  'book-b5': {
    zh: { ...BOOK_ZH, fontSize: 10.5, mt: 26, mb: 24, mi: 22, mo: 20 },
    en: { ...BOOK_EN, fontSize: 10, lineHeight: 1.55, titleSize: 15, mt: 26, mb: 24, mi: 22, mo: 20 },
  },
  paper: {
    zh: { fontSize: 10.5, lineHeight: 1.62, indent: 2, titleSize: 17, mt: 24, mb: 22, mi: 24, mo: 24, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-sans', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 600 },
    en: { fontSize: 10.5, lineHeight: 1.58, indent: 1.3, titleSize: 17, mt: 24, mb: 22, mi: 24, mo: 24, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-sans', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 600 },
  },
  'paper-a': {
    zh: { fontSize: 10.5, lineHeight: 1.55, indent: 2, titleSize: 16, mt: 25, mb: 25, mi: 24, mo: 24, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-serif', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 500 },
    en: { fontSize: 10.5, lineHeight: 1.55, indent: 1.3, titleSize: 16, mt: 25, mb: 25, mi: 24, mo: 24, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-serif', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 500 },
  },
  'paper-b': {
    zh: { fontSize: 10, lineHeight: 1.5, indent: 2, titleSize: 16, mt: 22, mb: 20, mi: 20, mo: 20, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-sans', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 700 },
    en: { fontSize: 10, lineHeight: 1.5, indent: 1.3, titleSize: 16, mt: 22, mb: 20, mi: 20, mo: 20, bodyFontCjk: 'noto-serif', bodyFontLatin: 'palatino', headFontCjk: 'noto-sans', headFontLatin: 'gillsans', quoteFontCjk: 'inherit', quoteFontLatin: 'inherit', headWeight: 700 },
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isPaper = () => $('theme').value.startsWith('paper');

function setStatusKey(key, err = false, params = {}) {
  state.statusKey = key; state.statusErr = !!err; state.statusParams = params;
  const s = $('status');
  s.textContent = t(key, params);
  s.className = 'status' + (err ? ' err' : '');
}

function updateFileName() {
  const el = $('fileName');
  if (state.fileName) el.textContent = t('selectedFile', { name: state.fileName, size: (state.fileSize / 1024 / 1024).toFixed(2) });
  else el.textContent = t('noFile');
}

function applyUiLang(lang) {
  state.uiLang = lang === 'en' ? 'en' : 'zh';
  document.documentElement.lang = state.uiLang === 'en' ? 'en' : 'zh-CN';
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => { el.setAttribute('label', t(el.dataset.i18nLabel)); });
  if (state.fileName && !$('title').value) $('title').placeholder = state.fileName.replace(/\.[^.]+$/, '');
  document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.uilang === state.uiLang));
  $('titleSizeLabel').textContent = t(isPaper() ? 'paperTitleSizeLabel' : 'chapterTitleSizeLabel');
  $('hint').innerHTML = t('hintHtml');
  updateSidebarToggleLabel();
  updateFileName();
  syncHeaderMode();
  setStatusKey(state.statusKey, state.statusErr, state.statusParams);
  try { localStorage.setItem('doc2book-ui-lang', state.uiLang); } catch (e) {}
}

function themeFiles(theme, lang) {
  if (theme === 'paper') return ['theme-paper.css'];
  if (theme === 'paper-a') return ['theme-paper.css', 'presets/paper-a.css'];
  if (theme === 'paper-b') return ['theme-paper.css', 'presets/paper-b.css'];
  const files = ['theme.css'];
  if (theme === 'book-a5') files.push('presets/a5.css');
  if (theme === 'book-b5') files.push('presets/b5.css');
  if (lang === 'en') files.push('theme-en.css');
  return files;
}

function paramsFromInputs() {
  return {
    fontSize: +$('fontSize').value, lineHeight: +$('lineHeight').value, indent: +$('indent').value,
    titleSize: +$('titleSize').value, mt: +$('mt').value, mb: +$('mb').value, mi: +$('mi').value, mo: +$('mo').value,
    bodyFontCjk: $('bodyFontCjk').value, bodyFontLatin: $('bodyFontLatin').value, headFontCjk: $('headFontCjk').value, headFontLatin: $('headFontLatin').value, quoteFontCjk: $('quoteFontCjk').value, quoteFontLatin: $('quoteFontLatin').value, cjkOverride: $('cjkOverride').checked,
    headWeight: $('headWeight').value, align: $('align').value, autoHyphen: $('autoHyphen').value, headerMode: $('headerMode').value,
  };
}

function combinedStack(cjkId, latinId, customId, defaultLatin = 'gillsans') {
  let cjkVal = $(cjkId).value, latinVal = $(latinId).value;
  if (cjkVal === 'inherit') cjkVal = $('bodyFontCjk').value;
  if (latinVal === 'inherit') latinVal = $('bodyFontLatin').value;
  const cjkRaw = HEAD_CJK[cjkVal] || HEAD_CJK['noto-sans'];
  const latinRaw = HEAD_LATIN[latinVal] || HEAD_LATIN[defaultLatin];
  const strip = (s) => s.replace(/, (?:serif|sans-serif)$/, '');
  const genericOf = (s) => (/sans-serif$/.test(s) ? 'sans-serif' : 'serif');
  const cjk = strip(cjkRaw);
  const latin = strip(latinRaw);
  const custom = $(customId).value.trim();
  const cjkFirst = $('cjkOverride').checked;
  const parts = cjkFirst ? [cjk, latin] : [latin, cjk];
  if (custom) parts.unshift(custom.includes(',') ? custom : `"${custom.replace(/"/g, '')}"`);
  const generic = cjkFirst ? genericOf(cjkRaw) : genericOf(latinRaw);
  return parts.join(', ') + ', ' + generic;
}

function hasBookTitle() {
  // 主标题留空时封面会用文件名，因此只要封面开启，页眉就有主标题可用
  return $('showCover').checked;
}

/* 页眉选项与实际输出保持一致：没有主标题（或关闭封面）时只能选“都用章名”，避免货不对板 */
function syncHeaderMode() {
  const sel = $('headerMode');
  const ok = hasBookTitle();
  for (const v of ['book-chapter', 'book-book']) {
    const o = sel.querySelector(`option[value="${v}"]`);
    if (o) o.disabled = !ok;
  }
  const hint = $('headerModeHint');
  if (!ok) {
    if (sel.value !== 'chapter-chapter') {
      state.headerPref = sel.value;
      sel.value = 'chapter-chapter';
    }
    hint.textContent = t('headerHintNoCover');
  } else {
    hint.textContent = '';
    if (sel.value === 'chapter-chapter' && state.headerPref && state.headerPref !== 'chapter-chapter') {
      sel.value = state.headerPref;
    }
  }
}

function applyPresetToInputs() {
  const theme = $('theme').value, lang = $('lang').value;
  const p = PRESETS[theme][lang] || PRESETS[theme].zh;
  $('fontSize').value = p.fontSize; $('lineHeight').value = p.lineHeight; $('indent').value = p.indent;
  $('titleSize').value = p.titleSize; $('mt').value = p.mt; $('mb').value = p.mb; $('mi').value = p.mi; $('mo').value = p.mo;
  $('bodyFontCjk').value = p.bodyFontCjk; $('bodyFontLatin').value = p.bodyFontLatin; $('headFontCjk').value = p.headFontCjk; $('headFontLatin').value = p.headFontLatin;
  $('quoteFontCjk').value = p.quoteFontCjk || 'inherit'; $('quoteFontLatin').value = p.quoteFontLatin || 'inherit'; $('headWeight').value = p.headWeight || '500';
  $('titleSizeLabel').textContent = t(isPaper() ? 'paperTitleSizeLabel' : 'chapterTitleSizeLabel');
  $('bookFields').style.display = isPaper() ? 'none' : '';
  $('headerModeRow').style.display = isPaper() ? 'none' : '';
  syncHeaderMode();
}

/* ---------- 脚注：页底脚注 / 文末尾注 ---------- */
function processFootnotes(html, mode) {
  const doc = new DOMParser().parseFromString('<div id="__root">' + html + '</div>', 'text/html');
  const root = doc.getElementById('__root');
  const notes = new Map();
  root.querySelectorAll('li[id^="footnote-"]').forEach((li) => {
    const c = li.cloneNode(true);
    c.querySelectorAll('a').forEach((a) => { if ((a.getAttribute('href') || '').startsWith('#footnote-ref-')) a.remove(); });
    notes.set(li.id, c.textContent.replace(/\s+/g, ' ').trim());
  });
  if (mode === 'footnote') {
    root.querySelectorAll('sup').forEach((sup) => {
      const a = sup.querySelector('a[href^="#footnote-"]');
      if (!a) return;
      const text = notes.get(a.getAttribute('href').slice(1)) || '';
      const span = doc.createElement('span');
      span.className = 'footnote';
      span.textContent = text;
      sup.replaceWith(span);
    });
    root.querySelectorAll('ol').forEach((ol) => {
      if (ol.children.length && Array.from(ol.children).every((li) => (li.id || '').startsWith('footnote-'))) ol.remove();
    });
  } else {
    root.querySelectorAll('ol').forEach((ol) => {
      if (ol.children.length && Array.from(ol.children).every((li) => (li.id || '').startsWith('footnote-'))) ol.classList.add('endnotes');
    });
  }
  return root.innerHTML;
}

/* ---------- 文档 HTML 组装 ---------- */
function buildBookHtml(rawHtml, lang, title, subtitle, author, opts) {
  const doc = new DOMParser().parseFromString('<div id="__root">' + rawHtml + '</div>', 'text/html');
  const root = doc.getElementById('__root');
  const chapters = [];
  const pre = [];
  let cur = null;
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === 1 && node.tagName === 'H1') {
      cur = { title: node.textContent.trim(), nodes: [] };
      chapters.push(cur);
    } else {
      (cur ? cur.nodes : pre).push(node);
    }
  }
  if (!chapters.length) {
    chapters.push({ title: title || (lang === 'en' ? 'Body' : '正文'), nodes: Array.from(root.childNodes) });
    pre.length = 0;
  }
  const numRe = /^((?:第[零〇一二三四五六七八九十百千0-9]+[章节卷部篇回]|Chapter\s+[0-9IVXLC]+|CHAPTER\s+[0-9IVXLC]+)\s*[:：.、-]?\s*)(.+)$/;
  const tocItems = [];
  const bodyParts = [];
  const endnoteLis = [];
  const extractEndnotes = (wrap) => {
    wrap.querySelectorAll('ol.endnotes').forEach((ol) => {
      Array.from(ol.children).forEach((li) => endnoteLis.push(li.cloneNode(true)));
      ol.remove();
    });
  };
  chapters.forEach((ch, i) => {
    const id = 'ch' + (i + 1);
    const nm = ch.title.match(numRe);
    if (nm && nm[2].trim()) {
      tocItems.push(`<li class="toc-item"><span class="toc-num">${esc(nm[1].trim())}</span><a href="#${id}">${esc(nm[2].trim())}</a></li>`);
    } else {
      tocItems.push(`<li class="toc-item"><a href="#${id}">${esc(ch.title)}</a></li>`);
    }
    const wrap = doc.createElement('div');
    ch.nodes.forEach((n) => wrap.appendChild(n.cloneNode(true)));
    extractEndnotes(wrap);
    if (opts.tocLevel2) {
      const subItems = [];
      wrap.querySelectorAll('h2').forEach((h2, j) => {
        const sid = `ch${i + 1}-s${j + 1}`;
        h2.id = sid;
        subItems.push(`<li class="toc-sub"><a href="#${sid}">${esc(h2.textContent.trim())}</a></li>`);
      });
      if (subItems.length) tocItems.push(...subItems);
    }
    bodyParts.push(`<section class="chapter"><h1 id="${id}">${esc(ch.title)}</h1>${wrap.innerHTML}</section>`);
  });
  const preWrap = doc.createElement('div');
  pre.forEach((n) => preWrap.appendChild(n.cloneNode(true)));
  extractEndnotes(preWrap);
  const preHtml = preWrap.innerHTML.trim();
  const notesLabel = lang === 'en' ? 'Notes' : '注释';
  if (endnoteLis.length && opts.showToc) tocItems.push(`<li class="toc-item"><a href="#notes">${notesLabel}</a></li>`);
  const parts = [];
  if (opts.showCover) {
    const coverSub = subtitle ? `<p class="cover-subtitle">${esc(subtitle)}</p>` : '';
    parts.push(`<section class="cover"><h1 class="cover-title">${esc(title || (lang === 'en' ? 'Untitled' : '未命名'))}</h1>${coverSub}${author ? `<p class="cover-author">${esc(author)}</p>` : ''}</section>`);
  }
  if (opts.showToc) {
    parts.push(`<nav id="toc" class="toc"><h1 class="toc-title">${lang === 'en' ? 'Contents' : '目录'}</h1><ol>${tocItems.join('')}</ol></nav>`);
  }
  if (preHtml) parts.push(preHtml);
  parts.push(...bodyParts);
  if (endnoteLis.length) {
    parts.push(`<section class="notes"><h1 id="notes" class="notes-title">${notesLabel}</h1><ol class="endnotes">${endnoteLis.map((li) => li.outerHTML).join('')}</ol></section>`);
  }
  return parts.join('\n');
}

function buildDocHtml() {
  const theme = $('theme').value, lang = $('lang').value;
  const title = $('title').value.trim() || state.fileName.replace(/\.[^.]+$/, '') || (lang === 'en' ? 'Untitled' : '未命名');
  const subtitle = $('subtitle').value.trim();
  const author = $('author').value.trim();
  if (!state.rawHtml) { state.docHtml = ''; return; }
  const processed = processFootnotes(state.rawHtml, $('footnoteMode').value);
  if (isPaper()) {
    let html = processed;
    if (!/<h1[\s>]/i.test(html)) html = `<h1>${esc(title)}</h1>` + html;
    if ($('footnoteMode').value === 'endnote') {
      const notesLabel = lang === 'en' ? 'Notes' : '注释';
      html = html.replace(/<ol[^>]*class="endnotes"[^>]*>/, (m) => `<h1 class="notes-title">${notesLabel}</h1>${m}`);
    }
    state.docHtml = html;
  } else {
    state.docHtml = buildBookHtml(processed, lang, title, subtitle, author, {
      showCover: $('showCover').checked, showToc: $('showToc').checked, tocLevel2: $('tocLevel2').checked,
    });
  }
}

/* ---------- CSS 拼接 ---------- */
async function buildCss() {
  const theme = $('theme').value, lang = $('lang').value, p = paramsFromInputs();
  let css = '';
  for (const f of themeFiles(theme, lang)) css += (await (await fetch('themes/' + f)).text()) + '\n';
  css = css.replace(/url\(["']?(?:\.\.?\/)?fonts\/([^"')]+)["']?\)/g, (m, f) => `url("${new URL('fonts/' + f, location.href).href}")`);
  const bodyStack = combinedStack('bodyFontCjk', 'bodyFontLatin', 'bodyFontCustom', 'palatino');
  const headStack = combinedStack('headFontCjk', 'headFontLatin', 'headFontCustom', 'gillsans');
  const quoteStack = combinedStack('quoteFontCjk', 'quoteFontLatin', 'quoteFontCustom', 'palatino');
  css += `\n:root {
  --body-font-size: ${p.fontSize}pt;
  --body-line-height: ${p.lineHeight};
  --para-indent: ${p.indent}em;
  --h1-size: ${p.titleSize}pt;
  --title-size: ${p.titleSize}pt;
  --h1-weight: ${p.headWeight};
  --title-weight: ${p.headWeight};
  --margin-top: ${p.mt}mm;
  --margin-bottom: ${p.mb}mm;
  --margin-inner: ${p.mi}mm;
  --margin-outer: ${p.mo}mm;
  --serif: ${bodyStack};
  --sans: ${headStack};
}\n`;
  if (quoteStack) css += `\nblockquote, blockquote p { font-family: ${quoteStack}; }\n`;
  if (!isPaper()) {
    const okTitle = hasBookTitle();
    const hm = p.headerMode;
    let leftHead = 'string(chapter-title)', rightHead = 'string(chapter-title)';
    if (hm === 'book-book' && okTitle) {
      leftHead = rightHead = 'string(book-title)';
    } else if (hm === 'book-chapter' && okTitle) {
      leftHead = 'string(book-title)';
    }
    css += `\n@page :left { @top-right { content: ${leftHead}; } }\n@page :right { @top-left { content: ${rightHead}; } }\n`;
    css += `\nsection.chapter, section.notes { page: body; break-before: right; }
section.chapter > h1, section.notes > h1 { break-before: auto; }
@page :nth(1 of body) { @top-left { content: none; } @top-center { content: none; } @top-right { content: none; } }\n`;
  }
  if (!$('showHeader').checked) {
    css += `\n@page { @top-left { content: none; } @top-center { content: none; } @top-right { content: none; } }
@page :left { @top-left { content: none; } @top-right { content: none; } }
@page :right { @top-left { content: none; } @top-right { content: none; } }
@page :first { @top-left { content: none; } @top-center { content: none; } @top-right { content: none; } }\n`;
  }
  if (!$('showFolio').checked) {
    css += `\n@page { @bottom-center { content: none; } }
@page :left { @bottom-left { content: none; } }
@page :right { @bottom-right { content: none; } }
@page :first { @bottom-center { content: none; } }\n`;
  }
  if ($('footnoteMode').value === 'endnote') {
    css += `\n.endnotes { font-size: 9pt; line-height: 1.55; padding-left: 1.8em; margin: 0.8em 0 0; }
.endnotes li { margin: 0.25em 0; }
.endnotes p { text-indent: 0; margin: 0; }
.endnotes a { display: none; }\n`;
  }
  if (p.align === 'left') css += `\np, li, blockquote, .footnote { text-align: left; }\n`;
  if (p.autoHyphen === 'on') {
    css += `\nhtml { hyphens: auto; }
p, li, blockquote { hyphens: auto; hyphenate-limit-chars: 6 3 3; hyphenate-limit-zone: 8%; }
`;
    if (lang === 'en') css += `\np, li, blockquote { text-justify: inter-word; }\n`;
  } else {
    css += `\nhtml { hyphens: manual; }\n`;
  }
  // 长标题 / 长脚注 / 长 URL 不撑破版心
  css += `\nh1, h2, h3, h4, h5, h6, p, li, blockquote, .footnote, .endnotes, .toc, .toc li, figcaption, td, th, pre, code, .notes-title {
  overflow-wrap: anywhere;
  word-break: break-word;
}
h1, h2, h3, h4, .toc-title, .notes-title { max-width: 100%; }\n`;
  state.cssText = css;
}

/* ---------- 预览（保留当前页码） ---------- */
function currentPage() {
  try {
    const vf = $('viewer').contentWindow;
    const s = vf && vf.document && vf.document.querySelector('#vivliostyle-page-slider');
    return s ? Math.max(1, Number(s.value) || 1) : 1;
  } catch (e) { return 1; }
}

function restorePage(target) {
  if (!target || target <= 1) return;
  let tries = 0;
  const timer = setInterval(() => {
    tries++;
    try {
      const vf = $('viewer').contentWindow;
      const d = vf && vf.document;
      if (d && d.body && d.body.getAttribute('data-vivliostyle-viewer-status') === 'complete') {
        const s = d.querySelector('#vivliostyle-page-slider');
        const max = s ? Number(s.max) : 0;
        if (s && max > 0) {
          clearInterval(timer);
          const p = Math.min(target, max);
          s.value = String(p);
          s.dispatchEvent(new Event('input', { bubbles: true }));
          s.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        }
      }
    } catch (e) {}
    if (tries > 70) clearInterval(timer);
  }, 200);
}

function exportTitle() {
  const title = $('title').value.trim() || state.fileName.replace(/\.[^.]+$/, '') || 'doc2book';
  const author = $('author').value.trim();
  return (!isPaper() && author) ? `${author} - ${title}` : title;
}

function safeFileName(name) {
  return String(name).replace(/[\\/:*?"<>|]/g, '_').trim() || 'document';
}

function showPreview(targetPage) {
  const lang = $('lang').value;
  const docTitle = exportTitle();
  state.previewTitle = docTitle;
  const html = `<!doctype html><html lang="${lang === 'en' ? 'en' : 'zh-CN'}"><head><meta charset="utf-8"><title>${esc(docTitle)}</title><style>${state.cssText}</style></head><body>${state.docHtml}</body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const viewer = $('viewer');
  viewer.src = 'vendor/vivliostyle/index.html#src=' + url + '&bookMode=false&renderAllPages=true&spread=false';
  state.blobUrls.push(url);
  while (state.blobUrls.length > 4) URL.revokeObjectURL(state.blobUrls.shift());
  $('empty').classList.add('hidden');
  state.pending = false;
  $('manualPreview').disabled = false;
  $('export').disabled = false;
  $('exportMd').disabled = false;
  setStatusKey('statusPreviewUpdated');
  restorePage(targetPage);
}

let timer = null;
function schedule({ rebuildDoc = false, resetPage = false } = {}) {
  clearTimeout(timer);
  if (!$('autoPreview').checked) {
    state.pending = true;
    $('export').disabled = true;
    $('exportMd').disabled = true;
    setStatusKey('statusPending');
    return;
  }
  timer = setTimeout(async () => {
    try {
      if (!state.loaded) return;
      const page = resetPage ? 1 : currentPage();
      if (rebuildDoc) buildDocHtml();
      await buildCss();
      showPreview(page);
    } catch (e) {
      setStatusKey('statusError', true, { msg: e.message });
    }
  }, 280);
}

async function previewNow() {
  if (!state.loaded) return;
  clearTimeout(timer);
  try {
    const page = currentPage();
    buildDocHtml();
    await buildCss();
    showPreview(page);
  } catch (e) {
    setStatusKey('statusError', true, { msg: e.message });
  }
}

/* ---------- Word 解析：先按大纲级别（outlineLvl）规范化标题，再交给 mammoth ---------- */
const MAMMOTH_STYLE_MAP = [
  ...['1', '2', '3', '4', '5', '6'].flatMap((n) => [
    `p[style-name='Heading ${n}'] => h${n}:fresh`,
    `p[style-name='标题 ${n}'] => h${n}:fresh`,
    `p[style-name='标题${n}'] => h${n}:fresh`,
  ]),
  "p[style-name='Quote'] => blockquote:fresh",
  "p[style-name='Intense Quote'] => blockquote:fresh",
  "p[style-name='Block Text'] => blockquote:fresh",
  "p[style-name='引用'] => blockquote:fresh",
  "p[style-name='明显引用'] => blockquote:fresh",
];

function styleNameLevel(name) {
  const n = String(name || '').trim();
  let m = n.match(/^(?:heading|标题)\s*([1-6])$/i);
  if (m) return +m[1];
  m = n.match(/^([一二三四五六])级标题$/);
  if (m) return '一二三四五六'.indexOf(m[1]) + 1;
  m = n.match(/^第([一二三四五六])级标题$/);
  if (m) return '一二三四五六'.indexOf(m[1]) + 1;
  m = n.match(/^([1-6])$/);
  if (m) return +m[1];
  return 0;
}

function parseOutlineStyles(stylesXml) {
  const info = new Map();
  const re = /<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g;
  let m;
  while ((m = re.exec(stylesXml))) {
    const attrs = m[1];
    if (!/w:type="paragraph"/.test(attrs)) continue;
    const idM = attrs.match(/w:styleId="([^"]+)"/);
    if (!idM) continue;
    const body = m[2];
    const nameM = body.match(/<w:name\s+w:val="([^"]*)"/);
    const outM = body.match(/<w:outlineLvl\s+w:val="(\d+)"/);
    const basedM = body.match(/<w:basedOn\s+w:val="([^"]+)"/);
    info.set(idM[1], {
      outline: outM ? Number(outM[1]) : null,
      basedOn: basedM ? basedM[1] : null,
      name: nameM ? nameM[1] : '',
    });
  }
  const resolved = new Map();
  for (const [id] of info) {
    let cur = id, depth = 0;
    while (cur && depth < 8) {
      const st = info.get(cur);
      if (!st) break;
      if (st.outline !== null) {
        if (st.outline >= 0 && st.outline <= 5) resolved.set(id, st.outline + 1);
        break;
      }
      const nl = styleNameLevel(st.name);
      if (nl) { resolved.set(id, nl); break; }
      cur = st.basedOn; depth++;
    }
  }
  return resolved;
}

async function preprocessDocx(arrayBuffer) {
  if (!window.JSZip) return { buf: arrayBuffer, styleMap: [] };
  try {
    const zip = await JSZip.loadAsync(arrayBuffer);
    const docFile = zip.file('word/document.xml');
    if (!docFile) return { buf: arrayBuffer, styleMap: [] };
    const stylesFile = zip.file('word/styles.xml');
    const stylesXml = stylesFile ? await stylesFile.async('string') : '';
    const styleLevels = parseOutlineStyles(stylesXml);
    let docXml = await docFile.async('string');
    const used = new Set();
    let changed = false;
    const pRe = /<w:p\b[^>]*>[\s\S]*?<\/w:p>/g;
    docXml = docXml.replace(pRe, (block) => {
      const pPrM = block.match(/<w:pPr\b[^>]*>([\s\S]*?)<\/w:pPr>/);
      if (!pPrM) return block;
      const pPr = pPrM[0], pPrInner = pPrM[1];
      let lvl = 0;
      const outM = pPrInner.match(/<w:outlineLvl\s+w:val="(\d+)"/);
      if (outM) {
        const n = Number(outM[1]);
        if (n >= 0 && n <= 5) lvl = n + 1;
      } else {
        const pStyleM = pPrInner.match(/<w:pStyle\b[^>]*w:val="([^"]+)"[^>]*\/>/);
        if (pStyleM && styleLevels.has(pStyleM[1])) lvl = styleLevels.get(pStyleM[1]);
      }
      if (!lvl) return block;
      const syn = `doc2bookh${lvl}`;
      used.add(lvl);
      let newInner = pPrInner;
      if (/<w:pStyle\b[^>]*\/>/.test(newInner)) {
        newInner = newInner.replace(/<w:pStyle\b[^>]*\/>/, `<w:pStyle w:val="${syn}"/>`);
      } else {
        newInner = `<w:pStyle w:val="${syn}"/>` + newInner;
      }
      changed = true;
      return block.replace(pPr, pPr.replace(pPrInner, newInner));
    });
    const styleMap = [...used].sort((x, y) => x - y).map((lvl) => `p.doc2bookh${lvl} => h${lvl}:fresh`);
    if (!changed) return { buf: arrayBuffer, styleMap };
    zip.file('word/document.xml', docXml);
    const buf = await zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
    return { buf, styleMap };
  } catch (e) {
    console.warn('docx 预处理失败，退回 mammoth 默认解析：', e);
    return { buf: arrayBuffer, styleMap: [] };
  }
}

async function convertDocx(buf) {
  const pre = await preprocessDocx(buf);
  const styleMap = [...MAMMOTH_STYLE_MAP, ...pre.styleMap];
  const res1 = await mammoth.convertToHtml({ arrayBuffer: pre.buf }, { styleMap });
  const names = new Set();
  for (const m of res1.messages || []) {
    const mm = /Unrecognised paragraph style: '([^']+)'/.exec(m.message || '');
    if (mm) names.add(mm[1]);
  }
  const extra = [];
  for (const name of names) {
    const n = name.trim();
    let lvl = 0;
    let m2 = n.match(/^(?:heading|标题)\s*([1-6])$/i) || n.match(/^([1-6])$/);
    if (m2) lvl = +m2[1];
    else {
      const cn = n.match(/^([一二三四五六])级标题$/);
      if (cn) lvl = '一二三四五六'.indexOf(cn[1]) + 1;
    }
    if (lvl >= 1 && lvl <= 6) extra.push(`p[style-name='${name}'] => h${lvl}:fresh`);
    else if (/quote|引用|摘录/i.test(n)) extra.push(`p[style-name='${name}'] => blockquote:fresh`);
  }
  const res = extra.length ? await mammoth.convertToHtml({ arrayBuffer: pre.buf }, { styleMap: [...styleMap, ...extra] }) : res1;
  return { value: res.value, messages: res.messages || [], styleNames: [...names] };
}

async function pickFile(file) {
  if (!file) return;
  state.fileName = file.name;
  state.fileSize = file.size;
  updateFileName();
  setStatusKey('statusParsing');
  try {
    if (/\.docx$/i.test(file.name)) {
      const res = await convertDocx(await file.arrayBuffer());
      state.rawHtml = res.value;
      if (res.messages && res.messages.length) console.warn('mammoth:', res.messages);
    } else {
      state.rawHtml = marked.parse(await file.text());
    }
    if (!$('title').value) $('title').placeholder = file.name.replace(/\.[^.]+$/, '');
    state.loaded = true;
    buildDocHtml();
    await buildCss();
    showPreview(1);
    if (!/<h1[\s>]/i.test(state.rawHtml)) setStatusKey('statusNoH1', true);
  } catch (e) {
    setStatusKey('statusParseFailed', true, { msg: e.message });
    console.error(e);
  }
}

/* ---------- 导出 Markdown ---------- */
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain;charset=utf-8' }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function htmlToMarkdown(html) {
  const doc = new DOMParser().parseFromString('<div id="__r">' + html + '</div>', 'text/html');
  const root = doc.getElementById('__r');
  const notes = [];
  const map = new Map();
  root.querySelectorAll('sup').forEach((sup) => {
    const a = sup.querySelector('a[href^="#footnote-"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const li = root.querySelector('li[id="' + id + '"]');
    if (!li) return;
    if (!map.has(id)) {
      const c = li.cloneNode(true);
      c.querySelectorAll('a').forEach((x) => { if ((x.getAttribute('href') || '').startsWith('#footnote-ref-')) x.remove(); });
      notes.push(c.textContent.replace(/\s+/g, ' ').trim());
      map.set(id, notes.length);
    }
    sup.textContent = '[^' + map.get(id) + ']';
  });
  root.querySelectorAll('ol').forEach((ol) => {
    if (ol.children.length && Array.from(ol.children).every((li) => (li.id || '').startsWith('footnote-'))) ol.remove();
  });
  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
  if (window.turndownPluginGfm && window.turndownPluginGfm.gfm) td.use(window.turndownPluginGfm.gfm);
  let md = td.turndown(root.innerHTML);
  if (notes.length) md += '\n\n' + notes.map((txt, i) => '[^' + (i + 1) + ']: ' + txt).join('\n\n') + '\n';
  return md;
}

function exportMarkdown() {
  if (!state.rawHtml) return;
  const md = htmlToMarkdown(state.rawHtml);
  const fileName = safeFileName(exportTitle()) + '.md';
  download(fileName, md, 'text/markdown;charset=utf-8');
  setStatusKey('statusExported', false, { name: fileName });
}

/* ---------- 事件绑定 ---------- */
const drop = $('drop'), fileInput = $('file');
drop.onclick = () => fileInput.click();
drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('hover'); };
drop.ondragleave = () => drop.classList.remove('hover');
drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('hover'); if (e.dataTransfer.files[0]) pickFile(e.dataTransfer.files[0]); };
fileInput.onchange = () => { if (fileInput.files[0]) pickFile(fileInput.files[0]); };

$('theme').onchange = () => { applyPresetToInputs(); schedule({ rebuildDoc: true }); };
$('lang').onchange = () => { applyPresetToInputs(); schedule({ rebuildDoc: true }); };
for (const id of ['showCover', 'showToc', 'tocLevel2', 'footnoteMode']) {
  $(id).onchange = () => {
    if (id === 'showCover') syncHeaderMode();
    if (id === 'showToc') $('tocLevel2').disabled = !$('showToc').checked;
    schedule({ rebuildDoc: true });
  };
}
for (const id of ['showHeader', 'showFolio', 'bodyFontCjk', 'bodyFontLatin', 'headFontCjk', 'headFontLatin', 'quoteFontCjk', 'quoteFontLatin', 'headWeight', 'align', 'autoHyphen', 'cjkOverride']) $(id).onchange = () => schedule();
$('headerMode').onchange = () => { state.headerPref = $('headerMode').value; schedule(); };
for (const id of ['bodyFontCustom', 'headFontCustom', 'quoteFontCustom']) $(id).oninput = () => schedule();
for (const id of ['fontSize', 'lineHeight', 'indent', 'titleSize', 'mt', 'mb', 'mi', 'mo']) $(id).oninput = () => schedule();
for (const id of ['title', 'subtitle', 'author']) $(id).oninput = () => { if (id === 'title') syncHeaderMode(); schedule({ rebuildDoc: true }); };

const SIDEBAR_KEY = 'doc2book-sidebar-collapsed';
function updateSidebarToggleLabel() {
  const collapsed = document.body.classList.contains('sidebar-collapsed');
  const btn = $('sidebarToggle');
  const label = t(collapsed ? 'expandSidebar' : 'collapseSidebar');
  btn.title = label; btn.setAttribute('aria-label', label);
  btn.textContent = collapsed ? '›' : '‹';
}
function setSidebarCollapsed(collapsed) {
  document.body.classList.toggle('sidebar-collapsed', collapsed);
  updateSidebarToggleLabel();
  try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) {}
}
$('sidebarToggle').onclick = () => setSidebarCollapsed(!document.body.classList.contains('sidebar-collapsed'));

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.onclick = () => applyUiLang(btn.dataset.uilang);
});

$('export').onclick = () => {
  const w = $('viewer').contentWindow;
  if (!w) return;
  setStatusKey('statusPrinting');
  const name = safeFileName(exportTitle());
  const oldTop = document.title;
  let oldViewer = '';
  try { oldViewer = w.document.title; w.document.title = name; } catch (e) {}
  document.title = name;
  // 标题保持为书名直到打印对话框关闭：Chrome 在保存 PDF 时才把
  // 文档标题写入 PDF 元数据，过早还原会导致 PDF 标题变成页面标题
  let done = false;
  const restore = (closed) => {
    if (done) return;
    done = true;
    document.title = oldTop;
    try { if (w.document) w.document.title = oldViewer; } catch (e) {}
    if (closed) setStatusKey('statusPrintClosed');
  };
  window.addEventListener('afterprint', () => restore(true), { once: true });
  try { w.addEventListener('afterprint', () => restore(true), { once: true }); } catch (e) {}
  try { w.focus(); w.print(); } catch (e) { restore(false); setStatusKey('statusPrintFailed', true, { msg: e.message }); }
};
$('exportMd').onclick = exportMarkdown;
$('manualPreview').onclick = () => previewNow();
$('autoPreview').onchange = () => {
  if ($('autoPreview').checked && state.loaded) previewNow();
};

let initialUiLang = 'zh';
try { initialUiLang = localStorage.getItem('doc2book-ui-lang') || 'zh'; } catch (e) {}
try { if (localStorage.getItem(SIDEBAR_KEY) === '1') document.body.classList.add('sidebar-collapsed'); } catch (e) {}
applyUiLang(initialUiLang);
applyPresetToInputs();
$('tocLevel2').disabled = !$('showToc').checked;
