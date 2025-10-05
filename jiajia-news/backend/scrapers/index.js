// backend/scrapers/index.js
import pLimit from 'p-limit';
import Database from 'better-sqlite3';
import { fetchChinanews } from './chinanews.js';
import { fetchQQnews } from './qqnews.js';
import { fetch163news } from './news163.js';
import { fetchToutiao } from './toutiao.js';

const db = new Database('../news.db'); // executed from backend/ so ../ refers repo root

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
)
`);

function upsertArticles(list) {
  if (!list || list.length === 0) return 0;
  const insert = db.prepare(`
    INSERT OR IGNORE INTO news (title, url, source, time, hot_score, category, fetched_at)
    VALUES (@title, @url, @source, @time, @hot_score, @category, datetime('now'))
  `);
  const updateScore = db.prepare(`
    UPDATE news SET hot_score = @hot_score, fetched_at = datetime('now') WHERE url = @url
  `);

  const tx = db.transaction((items) => {
    for (const it of items) {
      insert.run(it);
      // Ensure score is updated for recency
      updateScore.run({ '@hot_score': it.hot_score, '@url': it.url });
    }
  });
  tx(list);
  return list.length;
}

export async function fetchAllAndStore() {
  const limit = pLimit(3);
  const tasks = [
    limit(() => fetchChinanews()),
    limit(() => fetchQQnews()),
    limit(() => fetch163news()),
    limit(() => fetchToutiao())
  ];

  const results = await Promise.allSettled(tasks);
  let all = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) all.push(...r.value);
    else if (r.status === 'rejected') console.error('[scraper] one source failed:', r.reason?.message || r.reason);
  }

  // filter categories and basic dedupe by url
  all = all.filter(i => i && i.url && ['caijing', 'keji', 'zhengfa'].includes(i.category));
  const unique = [];
  const seen = new Set();
  for (const a of all) {
    if (!seen.has(a.url)) {
      unique.push(a);
      seen.add(a.url);
    }
  }

  const count = upsertArticles(unique);
  console.log(`[scrapers] 写入/更新 ${count} 条新闻`);
  return count;
}

// 如果作为单次脚本运行（供 Render Cron 使用）
if (process.argv.includes('--run-once')) {
  fetchAllAndStore()
    .then(cnt => {
      console.log('[scrapers] 单次执行完成，条数：', cnt);
      process.exit(0);
    })
    .catch(e => {
      console.error('[scrapers] 单次执行失败：', e.message);
      process.exit(1);
    });
}
