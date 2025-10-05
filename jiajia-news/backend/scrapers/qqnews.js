// backend/scrapers/qqnews.js
import axios from 'axios';
import cheerio from 'cheerio';

export async function fetchQQnews() {
  try {
    const url = 'https://new.qq.com/ch/tech'; // 科技频道示例（也可抓财经或社会）
    const { data } = await axios.get(url, { timeout: 12000, headers: { 'User-Agent': 'Mozilla/5.0' }});
    const $ = cheerio.load(data);
    const out = [];

    $('a').each((i, el) => {
      // 选取含标题的链接
      const title = $(el).text().trim();
      const href = $(el).attr('href');
      if (!title || !href) return;
      // 只抓站内新闻链接
      if (!/^https?:\/\/new.qq.com/.test(href)) return;
      const time = new Date().toISOString().slice(0,16).replace('T',' ');
      const hot_score = Math.max(4000 - i * 4, 80);
      // 简单分类：尝试把含 tech 字样的放 keji（仅示例)
      const category = /tech|科技|it/i.test(href + title) ? 'keji' : 'caijing';
      out.push({ title, url: href, source: '腾讯新闻', time, hot_score, category });
    });

    // 去重并返回前 50 条
    const unique = [];
    const seen = new Set();
    for (const item of out) {
      if (!seen.has(item.url)) { unique.push(item); seen.add(item.url); }
      if (unique.length >= 50) break;
    }

    console.log(`[qqnews] 抓取到 ${unique.length} 条`);
    return unique;
  } catch (e) {
    console.error('[qqnews] 抓取失败', e.message);
    return [];
  }
}
