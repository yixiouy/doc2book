# Third-party notices

`doc2book` 自身代码以 **AGPL-3.0-only** 发布（见根目录 `LICENSE`）。项目包含或依赖以下第三方组件：

| 组件 | 位置 | 许可证 | 来源 |
|---|---|---|---|
| Vivliostyle Viewer | `site/vendor/vivliostyle/` | AGPL-3.0 | https://github.com/vivliostyle/vivliostyle.js |
| Vivliostyle CLI（开发依赖） | `node_modules/@vivliostyle/cli` | AGPL-3.0 | https://github.com/vivliostyle/vivliostyle-cli |
| mammoth | `site/vendor/mammoth.min.js` | BSD-2-Clause | https://github.com/mwilliamson/mammoth.js |
| marked | `site/vendor/marked.umd.js` | MIT | https://github.com/markedjs/marked |
| turndown | `site/vendor/turndown.js` | MIT | https://github.com/mixmark-io/turndown |
| turndown-plugin-gfm | `site/vendor/turndown-plugin-gfm.js` | MIT | https://github.com/mixmark-io/turndown-plugin-gfm |
| JSZip | `site/vendor/jszip.min.js` | MIT OR GPL-3.0-or-later（本项目按 MIT 使用） | https://github.com/Stuk/jszip |
| Noto Serif SC（思源宋体同源） | `fonts/NotoSerifSC-VF.ttf`、`site/fonts/` | SIL OFL 1.1 | https://github.com/google/fonts/tree/main/ofl/notoserifsc |
| Noto Sans SC（思源黑体同源） | `fonts/NotoSansSC-VF.ttf`、`site/fonts/` | SIL OFL 1.1 | https://github.com/google/fonts/tree/main/ofl/notosanssc |

字体许可全文见 `fonts/OFL-NotoSerifSC.txt` 与 `fonts/OFL-NotoSansSC.txt`（同步到 `site/fonts/`）。

> 说明：`doc2book` 的静态网页嵌入了 AGPL-3.0 的 Vivliostyle Viewer，因此项目整体按 AGPL-3.0 开源；完整源码即本仓库。主题 CSS、转换脚本与网页界面为项目原创代码（同样以 AGPL-3.0 发布以保持整体一致）。
