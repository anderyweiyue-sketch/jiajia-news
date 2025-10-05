import React, { useEffect, useState } from 'react';

export default function App() {
  const [category, setCategory] = useState('caijing');
  const [news, setNews] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchData();
  }, [category, page]);

  async function fetchData() {
    try {
      const res = await fetch(`/api/news?page=${page}&category=${category}`);
      const data = await res.json();
      setNews(data.news || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-center text-2xl font-bold mb-6">嘉嘉嘉的新闻合集</h1>

      <div className="flex gap-3 justify-center mb-6">
        <button onClick={() => { setCategory('caijing'); setPage(1); }} className={category==='caijing' ? 'bg-blue-600 text-white px-4 py-2 rounded' : 'bg-white px-4 py-2 rounded'}>财经</button>
        <button onClick={() => { setCategory('keji'); setPage(1); }} className={category==='keji' ? 'bg-blue-600 text-white px-4 py-2 rounded' : 'bg-white px-4 py-2 rounded'}>科技</button>
        <button onClick={() => { setCategory('zhengfa'); setPage(1); }} className={category==='zhengfa' ? 'bg-blue-600 text-white px-4 py-2 rounded' : 'bg-white px-4 py-2 rounded'}>政法</button>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        {news.map((it, i) => (
          <a key={i} href={it.url} target="_blank" rel="noreferrer" className="block p-4 bg-white rounded shadow hover:shadow-lg transition">
            <div className="text-lg font-semibold">{it.title}</div>
            <div className="text-sm text-gray-500">{it.source} · {it.time || ''}</div>
          </a>
        ))}
        {news.length === 0 && (<div className="text-center text-gray-500">暂无新闻</div>)}
      </div>

      <div className="flex justify-center gap-3 mt-6">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-4 py-2 bg-white rounded">上一页</button>
        <div className="px-4 py-2 bg-white rounded">第 {page} 页</div>
        <button onClick={() => setPage(p => p + 1)} className="px-4 py-2 bg-white rounded">下一页</button>
      </div>

      <div className="text-center mt-4 text-sm text-gray-500">共 {total} 条 · 每页 10 条 · 数据每小时更新</div>
    </div>
  );
}
