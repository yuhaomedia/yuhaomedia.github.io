# 个人作品集网站使用说明

这套极简画廊风作品集参考了新媒体艺术家作品集的版式与交互，**无需安装 Node.js 或任何构建工具**，可直接本地预览，并 0 预算部署到 `https://yuhaomedia.github.io/`。

## 1. 立即预览
- 直接运行仓库外层的 `预览个人网站.ps1`（自动启动 `http://127.0.0.1:8000` 并打开浏览器）；
- 或直接双击 `index.html` 在浏览器中查看。

## 2. 目录结构与更新作品
图片已按作品拆分为独立文件夹，存放在 `assets/images/` 下：

```text
assets/images/
  site/                                 # 首页主视觉与个人肖像
  架空层坐标-stilt-floor-coordinates/    # 每件作品一个独立文件夹
  安寝系列-good-night-series/
  ...
```

新增或替换作品时：
1. 在 `assets/images/` 下新建或打开对应作品文件夹，放入轻量化 WebP 图片（`assets/videos/` 可放 10MB 以内的短循环 MP4）。
2. 用记事本或 VS Code 打开 `data/projects.js`：
   - 修改 `site` 里的名字、大标题、副标题、邮箱和社媒链接。
   - 在 `projects` 数组里填入作品标题、分类、年份、封面图 `cover`、悬停切换图 `hoverCover`（或悬停静音循环视频 `hoverVideo`）及 `gallery` 图片列表。
   - 完整视频直接填 **YouTube / Vimeo / B站链接** 或 **Cloudflare R2 MP4 直链** 到 `videoUrl`，程序会自动识别并生成播放器。

## 3. 推送到 yuhaomedia.github.io
可直接运行仓库外层的 `部署个人网站.ps1` 一键提交推送，或在当前目录执行：

```bash
git add -A
git commit -m "Update portfolio"
git push origin main
```

等待 1–2 分钟，刷新 https://yuhaomedia.github.io/ 即可生效。
