# LUMEN 流明眼镜 · 线上产品画册

把 6 本眼镜系列 PDF 画册（共 790 款型）做成的高端静态展示网站，已托管在 **GitHub Pages**：

- 🌐 线上地址：**https://kewbing.github.io/lumen/**
- 📦 仓库地址：**https://github.com/Kewbing/lumen**

- 六大系列：太阳镜（283）、平光镜（169）、老花镜（287）、折叠太阳镜（35）、眉毛架（10）、骑行镜（6）
- 每款含：型号 MODEL、尺寸 SIZE、材质 Material、配色色名（由画册页自动识别）
- 功能：系列瀑布流、按材质筛选、按型号 / 颜色 / 材质即时搜索、排序、详情灯箱（← → 翻页、Esc 关闭）、深链分享（`#m=12`）、全站 790 款检索、移动端适配
- 价格：画册未含价格，当前全部款型显示「价格请询价」，详情弹窗内可一键「邮件询价」（预填型号/尺寸/材质）
- 联系方式：**anychew77@gmail.com**（独立联系页 `contact.html`，支持复制邮箱、按系列快速询价；导航 / 页脚均有入口）
- 多语言：右上角语言切换器支持 **中文 / English / 日本語 / 한국어 / Español** 五种语言，选择会记在浏览器（`localStorage`），全站文案、页面标题、卡片、详情弹窗、询价邮件模板、空状态与复制提示均随语言切换；搜索支持本地化关键词（如 `metal`、`photochromic`、`ミラー`、`선글라스`、`gafas de sol` 等自动映射到画册数据词）。也可用 `?lang=en` 直接打开指定语言（如 `https://kewbing.github.io/lumen/?lang=ja`）。

## 目录结构

```
index.html                 首页（Hero / 系列巡礼 / 本季精选 / 品牌理念 / 型号速查）
all.html                   全部款型（790 款，按系列筛选 + 搜索）
about.html                 品牌理念
contact.html               联系方式（邮箱 anychew77@gmail.com）
collections/<系列>/        六个系列页（sunglasses / optical / reading / folding / browline / cycling）
404.html                   404 页
assets/
  css/style.css            全站样式
  js/app.js                交互脚本（筛选 / 搜索 / 灯箱 / 动效 / 语言切换）
  data/catalog.js          全部款型数据（型号 / 尺寸 / 材质 / 配色）
  data/i18n.js             五语言文案字典（window.I18N）与本地化搜索同义词（window.I18N_SEARCH）
  catalog/<系列>/          产品图：xxx.webp 整页原图、xxxc.webp 卡片图、xxxt.webp 缩略图
  fonts/                   自托管字体（Cormorant Garamond / Inter / Noto Serif SC / Noto Sans SC 子集）
  img/favicon.svg
```

## 本地预览

```bash
# 在项目根目录执行
python -m http.server 8080
# 浏览器打开 http://localhost:8080
```

## 分支与部署说明

- `main`：源码主分支（日常修改在这里提交）。
- `gh-pages`：GitHub Pages 发布分支（仓库 Settings → Pages 已配置为从 `gh-pages` 分支根目录构建，推送后自动发布）。
- 更新上线流程：

```bash
# 1) 在 main 上提交修改后，同步到 gh-pages 触发重新发布
git push origin main
git push origin main:gh-pages
```

等待约 1 分钟后访问 https://kewbing.github.io/lumen/ 即可看到更新。

> 说明：仓库 Settings → Pages → Source 为「Deploy from a branch → gh-pages /(root)」。
> 如需改用 GitHub Actions 部署，可在 Settings → Pages 将 Source 改为 GitHub Actions 并自行添加工作流。

## 如何填写价格 / 修改联系方式

- **价格**：`assets/data/catalog.js` 中每款都有一个 `"price":null` 字段。把 `null` 改成数字（如 `199`）后，卡片与详情弹窗会显示 `¥199`；保持 `null` 则显示「价格请询价」。批量改价可修改交付工作区 `work/build.py` 的 `load_data()` 后重新生成。
- **联系方式**：邮箱同时写在 `contact.html`、各页页脚、`assets/js/app.js` 的 `CONTACT_EMAIL`（用于弹窗「邮件询价」与「复制邮箱」）。修改后重新发布即可。
- **修改多语言文案**：全部翻译集中在 `assets/data/i18n.js`（按 `zh / en / ja / ko / es` 分组，键名与页面元素上的 `data-i18n` 对应，`{models}`、`{n}`、`{coll}` 等为占位符）；本地化搜索词映射在同一文件的 `window.I18N_SEARCH`。改完直接刷新页面即可生效，无需重新构建。新增中文文案后，建议在交付工作区重新运行 `subset_fonts.py` 更新中文字体子集（日文假名已包含在子集内，韩文使用系统字体回退）。

## 常见问题

- **页面能打开但图片 404？** 确认 `assets/catalog/` 已完整推送（约 50MB，GitHub 单仓库上限 1GB，无压力）。
- **自定义域名？** 在 Settings → Pages → Custom domain 填写，并在域名服务商处添加 CNAME 解析。
- **修改品牌名 / 文案？** 页面为静态生成产物；品牌名、系列文案、精选款等集中在交付工作区 `work/build.py`，改后重新运行 `build.py` 与 `subset_fonts.py` 即可。

## 说明

- 产品图片均由原 PDF 画册逐页渲染并压缩为 WebP（整页原图 880px、卡片图、440px 缩略图），总大小约 50MB。
- 型号 / 尺寸 / 材质 / 配色由 OCR 自动识别，已做清洗与规范化；如个别款型信息与原画册有出入，以原画册为准。
- 字体均为开源字体（SIL OFL）：Cormorant Garamond、Inter、Noto Serif SC、Noto Sans SC。
