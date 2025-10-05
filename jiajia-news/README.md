嘉嘉嘉的新闻合集

项目说明：
- 后端：Node.js + Express + SQLite，定时爬取新闻并提供 /api/news
- 前端：React + Tailwind，显示新闻列表
- 部署平台：Render（render.yaml 已包含 web/cron/static 三项）

部署步骤（简要）：
1. 将本仓库 push 到 GitHub
2. 在 Render 创建服务或直接导入仓库（render.yaml 会自动创建服务）
3. 等待构建完成，访问 Render 分配的域名

注意事项：
- 爬虫使用 cheerio，可能需要根据目标网站 DOM 调整选择器
- 合规问题：请遵守各站点的 robots.txt 与版权规定
