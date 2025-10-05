// backend/scrapers/chinanews.js
import axios from 'axios';
import cheerio from 'cheerio';

export async function fetchChinanews() {
  try {
    const url = 'https://finance.chinanews.com.cn/';
    const { data } = await axios.get(url, { timeout: 12000, headers: { 'User-Agent': 'Mozilla/5.0' }});
    const $ = cheerio.load(data);
    const out = [];

    // 多个可能选择器做兼容
    $('.content_list li, .news_list li, .list li').each((i, el) => {
      const a = $(el).find('a').first();
      let title = a.text().trim();
      let href = a.attr('href');
      if (!title || !href) return;
      if (!href.startsWith('http')) href = 'https://finance.chinanews.com.cn' + (href.startsWith('/') ? href.slice(1) : href);
      let time = $(el).find('.dd_time').text().trim();
      if (!time) time = new Date().toISOString().slice(0,16).replace('T',' ');
      const hot_score = Math.max(5000 - i * 5, 100); // 简單模拟
      out.push({ title, url: href, source: '中国新闻网', time, hot_score, category: 'caijing' });
    });

    console.log(`[chinanews] 抓取到 ${out.length} 条`);
    return out;
  } catch (e) {
    console.error('[chinanews] 抓取失败', e.message);
    return [];
  }
}
