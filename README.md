# 个人作品集网站使用说明

这套极简画廊风作品集参考了新媒体艺术家作品集的版式与交互，**无需安装 Node.js 或任何构建工具**，可直接本地双击预览，并 0 预算部署到 `yuhaoxyz.github.io`。

## 1. 立即预览
直接双击 `index.html` 即可在浏览器中查看完整效果。

## 2. 替换成你自己的作品
1. 在当前目录下新建 `assets/images/`（放 WebP 图片）和 `assets/videos/`（放 10MB 以内的短循环 MP4）。
2. 用记事本或 VS Code 打开 `data/projects.js`：
   - 修改 `site` 里的名字、大标题、副标题、邮箱和社媒链接。
   - 在 `projects` 数组里填入你的作品标题、分类、年份、封面图 `cover`、悬停切换图 `hoverCover`（或悬停静音循环视频 `hoverVideo`）。
   - 完整视频直接填 **YouTube / Vimeo / B站链接** 或 **Cloudflare R2 MP4 直链** 到 `videoUrl`，程序会自动识别并生成播放器。

## 3. 推送到 yuhaoxyz.github.io
把本文件夹里的所有文件复制到你本地的 `yuhaoxyz.github.io` 仓库根目录，然后执行：

```bash
git add .
git commit -m "Launch new portfolio"
git push
```

等待 1–2 分钟，刷新你的 GitHub Pages 站点即可生效。
