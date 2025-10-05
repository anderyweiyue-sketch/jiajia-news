// backend/scrapers/toutiao.js
import axios from 'axios';
import cheerio from 'cheerio';

export async function fetchToutiao() {
  try {
    // 今日头条首页为动态内容，这里尝试抓取头条号或频道的静态列表（可能需要调整)
    const url = 'https://www.toutiao.com/ch/news_tech/'; // 科技频道示例
    const { data } = await axios.get(url, { timeout: 12000, headers: { 'User-Agent': 'Mozilla/5.0' }});
    const $ = cheerio.load(data);
    const out = [];

    $('a').each((i, el) => {
      const title = $(el).text().trim();
      const href = $(el).attr('href');
      if (!title || !href) return;
      let full = href;
      if (href.startsWith('/')) full = 'https://www.toutiao.com' + href;
      if (!/^https?:\/\//.test(full)) return;
      const time = new Date().toISOString().slice(0,16).replace('T',' ');
      const hot_score = Math.max(3500 - i * 3, 50);
      // 简单分类同样按关键词
      const category = /tech|科技|it/i.test(title) ? 'keji' : 'caijing';
      out.push({ title, url: full, source: '今日头条', time, hot_score, category });
    });

    // 去重
    const unique = [];
    const seen = new Set();
    for (const it of out) {
      if (!seen.has(it.url)) { unique.push(it); seen.add(it.url); }
      if (unique.length >= 40) break;
    }
    console.log(`[toutiao] 抓取到 ${unique.length} 条`);
    return unique;
  } catch (e) {
    console.error('[toutiao] 抓取失败', e.message);
    return [];
  }
}
