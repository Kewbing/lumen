# LUMEN 流明眼镜 · 线上产品画册

把 6 本眼镜系列 PDF 画册（共 790 款型）做成的高端静态展示网站，可直接托管到 **GitHub Pages**，无需服务器、无需构建。

- 六大系列：太阳镜（283）、平光镜（169）、老花镜（287）、折叠太阳镜（35）、眉毛架（10）、骑行镜（6）
- 每款含：型号 MODEL、尺寸 SIZE、材质 Material、配色色名（由画册页自动识别）
- 功能：系列瀑布流、按材质筛选、按型号 / 颜色 / 材质即时搜索、排序、详情灯箱（← → 翻页、Esc 关闭）、深链分享（`#m=12`）、全站 790 款检索、移动端适配

## 目录结构

```
index.html                 首页（Hero / 系列巡礼 / 本季精选 / 品牌理念 / 型号速查）
all.html                   全部款型（790 款，按系列筛选 + 搜索）
about.html                 品牌理念
collections/<系列>/        六个系列页（sunglasses / optical / reading / folding / browline / cycling）
404.html                   404 页
assets/
  css/style.css            全站样式
  js/app.js                交互脚本（筛选 / 搜索 / 灯箱 / 动效）
  data/catalog.js          全部款型数据（型号 / 尺寸 / 材质 / 配色）
  catalog/<系列>/          产品图：xxx.webp 整页原图、xxxc.webp 卡片图、xxxt.webp 缩略图
  fonts/                   自托管字体（Cormorant Garamond / Inter / Noto Serif SC / Noto Sans SC 子集）
  img/favicon.svg
.github/workflows/pages.yml  GitHub Pages 自动部署工作流
```

## 本地预览

```bash
# 在项目根目录执行
python -m http.server 8080
# 浏览器打开 http://localhost:8080
```

> 直接双击 index.html 也可浏览大部分内容，但建议用本地服务器以获得完整体验。

## 部署到 GitHub Pages（3 步）

### 1. 在 GitHub 新建仓库

登录 GitHub → 右上角 **+** → **New repository** → 仓库名填 `lumen-eyewear`（或任意英文名），可见性选 **Public** → 创建（不要勾选 README）。

### 2. 推送本目录代码

在项目根目录（本文件所在目录）打开终端执行：

```bash
git remote add origin https://github.com/<你的GitHub用户名>/lumen-eyewear.git
git push -u origin main
```

> 首次推送会要求登录 GitHub（浏览器授权或输入用户名 + Personal Access Token）。
> 本目录已经初始化好 git 并完成首次提交（main 分支），无需再 `git init`。

### 3. 开启 Pages

进入仓库 **Settings → Pages → Build and deployment**：

- **Source** 选择 **GitHub Actions**（推荐，仓库已自带 `.github/workflows/pages.yml`，推送后自动部署）；
- 或者 Source 选择 **Deploy from a branch** → Branch 选 `main` → 目录选 `/(root)` → Save。

等待 1–2 分钟，访问：

```
https://<你的GitHub用户名>.github.io/lumen-eyewear/
```

### 想要更短的根域名？

把仓库名改成 `<你的GitHub用户名>.github.io`（例如 `kewbing.github.io`），站点即可通过
`https://<你的GitHub用户名>.github.io/` 直接访问。
⚠️ 注意：若该仓库已用于现有博客，请勿覆盖；请改用上面的独立仓库（项目页）方式。

## 常见问题

- **页面能打开但图片 404？** 确认 `assets/catalog/` 已完整推送（约 50MB，GitHub 单仓库上限 1GB，无压力）。
- **自定义域名？** 在 Settings → Pages → Custom domain 填写，并在域名服务商处添加 CNAME 解析。
- **修改品牌名 / 文案？** 页面为静态生成产物；品牌名、系列文案、精选款等集中在构建脚本 `build.py`（位于交付工作区 `work/`），改后重新生成即可。

## 说明

- 产品图片均由原 PDF 画册逐页渲染并压缩为 WebP（整页原图 880px、卡片图、440px 缩略图），总大小约 50MB。
- 型号 / 尺寸 / 材质 / 配色由 OCR 自动识别，已做清洗与规范化；如个别款型信息与原画册有出入，以原画册为准。
- 字体均为开源字体（SIL OFL）：Cormorant Garamond、Inter、Noto Serif SC、Noto Sans SC。
