// backend/server.js
import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { schedule } from 'node-cron';
import { fetchAllAndStore } from './scrapers/index.js';

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

const db = new Database('./news.db');
db.exec(`
CREATE TABLE IF NOT EXISTS news (
  id INTEGER PRIMARY KEY,
  title TEXT,
  url TEXT UNIQUE,
  source TEXT,
  time TEXT,
  hot_score INTEGER,
  category TEXT,
  fetched_at TEXT
);
`);

// API: /api/news?page=1&category=caijing
app.get('/api/news', (req, res) => {
  const categoryParam = req.query.category || 'caijing';
  const page = Math.max(1, parseInt(req.query.page || '1', 10));
  const pageSize = 10;
  const offset = (page - 1) * pageSize;

  const countStmt = db.prepare('SELECT COUNT(*) AS cnt FROM news WHERE category = ?');
  const total = (countStmt.get(categoryParam) || {}).cnt || 0;

  const stmt = db.prepare(`
    SELECT title, url, source, time, hot_score
    FROM news
    WHERE category = ?
    ORDER BY hot_score DESC, fetched_at DESC
    LIMIT ? OFFSET ?
  `);
  const rows = stmt.all(categoryParam, pageSize, offset);
  res.json({
    status: 'ok',
    category: categoryParam,
    page,
    pageSize,
    total,
    news: rows
  });
});

// 启动服务
app.listen(PORT, async () => {
  console.log(`嘉嘉嘉 后端运行于 http://0.0.0.0:${PORT}`);
  // 启动时先跑一次抓取（尽量让数据库有初始数据）
  try {
    await fetchAllAndStore();
  } catch (e) {
    console.error('启动时抓取失败：', e.message);
  }
});

// 同步内置定时任务（双保险；Render 的 Cron 会以单次方式调用 scrapers/index.js --run-once）
schedule('0 * * * *', async () => {
  console.log('[cron] 每小时抓取任务触发', new Date().toISOString());
  try {
    await fetchAllAndStore();
  } catch (e) {
    console.error('定时抓取失败：', e.message);
  }
});
