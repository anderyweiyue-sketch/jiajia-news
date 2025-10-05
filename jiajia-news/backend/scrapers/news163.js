// backend/scrapers/news163.js
import axios from 'axios';
import cheerio from 'cheerio';

export async function fetch163news() {
  try {
    const url = 'https://tech.163.com/'; // 科技频道示例，可换财经频道
    const { data } = await axios.get(url, { timeout: 12000, headers: { 'User-Agent': 'Mozilla/5.0' }});
    const $ = cheerio.load(data);
    const out = [];

    $('.data_row, .item').each((i, el) => {
      const a = $(el).find('a').first();
      const title = a.text().trim();
      let href = a.attr('href');
      if (!title || !href) return;
      if (!href.startsWith('http')) href = 'https://tech.163.com' + href;
      const time = new Date().toISOString().slice(0,16).replace('T',' ');
      const hot_score = Math.max(3000 - i * 3, 60);
      out.push({ title, url: href, source: '网易新闻', time, hot_score, category: 'keji' });
    });

    const unique = [];
    const seen = new Set();
    for (const it of out) {
      if (!seen.has(it.url)) { unique.push(it); seen.add(it.url); }
      if (unique.length >= 40) break;
    }
    console.log(`[163] 抓取到 ${unique.length} 条`);
    return unique;
  } catch (e) {
    console.error('[163] 抓取失败', e.message);
    return [];
  }
}
