# Longyu Zhou 个人主页

[打开主页](https://jayden-zhou-research.github.io/)

网站文件都在 [`site/`](site/) 里。GitHub Pages 把这个目录发布到网站根地址，所以线上网址里没有 `/site/`。

## 内容在哪儿改

| 想修改的内容 | 文件 | 在文件里搜索 |
| --- | --- | --- |
| 首页姓名和个人简介 | [`site/index.html`](site/index.html) | `class="biography"`、`id="profile-name"` |
| 头像和社交链接 | [`site/index.html`](site/index.html)、[`portrait.png`](site/assets/homepage/portrait.png) | `class="portrait-frame"`、`class="portrait-dock"`、`class="profile-meta"`。更换照片时可用同名 PNG 覆盖原文件。 |
| 「Meet me」中英文介绍 | [`site/index.html`](site/index.html) | `id="intro-story"`。中文在标签内，英文在 `data-en` 属性中。 |
| 首页动态 | [`site/index.html`](site/index.html) | `id="news"`。把最新一条放在列表最前面，前 5 条显示在首页，其余可从 **All news** 打开。 |
| 首页精选论文 | [`site/index.html`](site/index.html) | `id="publications"`。每篇论文是一个 `<tr data-tags="…">`。 |
| 完整论文归档 | [`site/publications/index.html`](site/publications/index.html) | `Publication Archive`。这个页面有自己的列表，需要单独维护。 |
| 独立个人履历 | [`site/about/index.html`](site/about/index.html) | `Biography` |
| 首页经历与项目 | [`site/index.html`](site/index.html) | `id="experience"`、`id="projects"` |
| 学术服务、教学和荣誉 | [`site/index.html`](site/index.html)、[`site/tutorials/index.html`](site/tutorials/index.html) | 首页搜索 `id="service"`、`id="awards"`，教学资源页搜索 `Tutorials`。 |
| 页脚与旧站存档 | [`site/index.html`](site/index.html)、[`site/legacy-home.html`](site/legacy-home.html) | 首页搜索 `class="mountain-footer"`。原主页的内容在 `legacy-home.html`。 |

## 布局、样式和交互

| 文件 | 对应模块 |
| --- | --- |
| [`site/assets/zhou-home.css`](site/assets/zhou-home.css) | 首页的自定义样式。调整窄屏头像和简介并排布局时，搜索 `@media (max-width: 700px)` 和 `.profile`。 |
| [`site/assets/academic-glass.css`](site/assets/academic-glass.css) | 模板的玻璃导航、页面排版、配色、深色模式和响应式布局。桌面头像和简介的列宽在 `.profile`。 |
| [`site/stylesheet.css`](site/stylesheet.css)、[`site/assets/reference-publications.css`](site/assets/reference-publications.css) | 模板基础样式和论文区域的基础样式。首页的 `<head>` 里可以看到所有样式的加载顺序。 |
| [`site/assets/homepage/home.css`](site/assets/homepage/home.css) | 独立履历、论文归档和 Tutorials 页的样式。 |
| [`site/assets/zhou-home.js`](site/assets/zhou-home.js) | 论文筛选及展开、新闻弹窗、返回顶部。 |
| [`site/assets/academic-glass.js`](site/assets/academic-glass.js)、[`site/assets/ascii-ocean.js`](site/assets/ascii-ocean.js) | 主题切换、导航高亮、论文图片放大、介绍弹窗和背景动画。 |
| [`site/assets/homepage/`](site/assets/homepage/)、[`site/images/experience/`](site/images/experience/) | 前者存头像和论文图，后者存介绍和页脚的背景图。 |

## 例子：添加一篇论文

1. 打开 [`site/index.html`](site/index.html)，搜索 `id="publications"`。
2. 复制一篇现有论文的整个 `<tr data-tags="…">…</tr>`，放到列表前面，然后替换标题、作者、年份、期刊和链接。需要配图时，把图片上传到 `site/assets/homepage/`，再修改这个条目里的 `src`。
3. 标签用英文逗号分隔，例如 `data-tags="twins,ran"`。`twins` 是数字孪生，`ran` 是 AI-RAN，`agents` 是 Agentic AI，`uav` 是低空无人机。筛选数量会自动计算。
4. 希望完整归档也收录这篇论文时，再更新 [`site/publications/index.html`](site/publications/index.html)。

## 在 GitHub 上编辑并发布

1. 打开要改的文件，点击右上方的铅笔图标 **Edit this file**。
2. 改完点击 **Commit changes**，提交到 `main`。也可以先提交到分支，合并到 `main` 后发布。
3. 打开 [Actions](https://github.com/jayden-zhou-research/jayden-zhou-research.github.io/actions)，等 **Deploy academic homepage** 显示绿色对勾，再刷新主页。

[发布配置](.github/workflows/static.yml)直接读取 `site/`。仓库根目录的 ZIP 是此前发布的备份。

首页模板来自 [Rongsheng Wang](https://github.com/w-r-s/w-r-s.github.io)。
