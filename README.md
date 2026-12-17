# Night 的个人作品集

[访问 nightmin.com](https://nightmin.com/) · [直接查看 Ω Notes](https://nightmin.com/#omega-notes) · [体验 HCJ Studio](https://html.nightmin.com/)

这是一个静态网站。双击 `index.html` 就能预览，无需安装依赖或构建。也可以在仓库目录运行 `python -m http.server 8000 --bind 127.0.0.1`，再打开 [本地预览](http://127.0.0.1:8000/)。

## 更新作品

1. 在 [index.html](index.html) 中搜索作品名。每个 `<article>` 包含一张卡片、项目介绍和相关链接。
2. 修改 `summary` 里的标题、简介和技术栈，修改 `story` 里的详情和按钮地址。保留已有的 `id`，这样以前分享的链接仍然有效。HCJ Studio 的卡片和详情里各有一个在线体验链接，更换域名时记得一起修改。
3. 添加新作品时，复制一个完整的 `<article>`。例如给新作品设置 `id="new-app"`，同时将卡片链接改为 `href="#new-app"`。分类 `data-type` 可填 `app`、`ai` 或 `game`，多个分类用空格隔开。
4. 将封面放入 [assets](assets/)，在卡片的 `img` 中更新文件名。当前封面为 216 × 106 的像素画，分享预览图为 1200 × 630 的 `share.png`。

[css/style.css](css/style.css) 控制排版和配色。[js/main.js](js/main.js) 负责筛选、项目详情、滚动条、复制链接和鼠标互动。动效会跟随系统的减少动态效果设置。关闭 JavaScript 后，项目详情会直接显示在卡片下方。

## 发布

[GitHub 仓库](https://github.com/NightMin2002/nightmin.com) 已连接 [Vercel 项目](https://vercel.com/nightmins-projects/nightmin-com)。推送到 `main` 会触发正式部署。只改文字时也可以在 GitHub 打开 `index.html`，点击铅笔编辑，检查差异后提交。

Vercel 会运行 `node build.mjs`，将 CSS 和 JavaScript 嵌入发布用的 HTML，给图片地址加上内容版本号。这样回访时，浏览器不会把新版页面和旧版样式、脚本组合在一起。日常只需修改源码，`dist/` 由部署自动生成。

要检查发布版本，在仓库目录运行 `node build.mjs`，打开 `dist/index.html`。发布后还可以用之前访问过网站的浏览器重新打开首页，确认能点出小猫的爱心、切换分类并打开作品。
