'use client';

import { useEffect, useState, useCallback } from 'react';
import SourceTabs from './SourceTabs';
import NewsCard from './NewsCard';
import type { NewsItem, SourceKey, ApiNewsResponse } from '@/types';

const REFRESH_MS = 15 * 60 * 1000;

export default function NewsFeed({
  onLastUpdated,
}: {
  onLastUpdated: (t: string) => void;
}) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [activeSource, setActiveSource] = useState<SourceKey>('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch('/api/news');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: ApiNewsResponse = await res.json();
      setItems(data.items);
      onLastUpdated(data.lastUpdated);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [onLastUpdated]);

  useEffect(() => {
    fetchNews();
    const id = setInterval(fetchNews, REFRESH_MS);
    return () => clearInterval(id);
  }, [fetchNews]);

  const keyword = query.trim().toLowerCase();
  const visible = items
    .filter((n) => activeSource === 'all' || n.sourceKey === activeSource)
    .filter((n) => !keyword || n.title.toLowerCase().includes(keyword) || n.summary.toLowerCase().includes(keyword));

  return (
    <div className="flex flex-col gap-4">
      {/* Search bar */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索新闻标题..."
          className="w-full pl-9 pr-9 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder-gray-400"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="清除搜索"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <SourceTabs active={activeSource} onChange={setActiveSource} />

      {loading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-100 p-4 animate-pulse">
              <div className="flex gap-2 mb-2">
                <div className="h-4 w-14 bg-gray-100 rounded" />
                <div className="h-4 w-16 bg-gray-100 rounded" />
              </div>
              <div className="h-4 bg-gray-100 rounded mb-1.5" />
              <div className="h-4 w-3/4 bg-gray-100 rounded mb-2" />
              <div className="h-3 bg-gray-50 rounded mb-1" />
              <div className="h-3 w-5/6 bg-gray-50 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">
          Failed to load news: {error}
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="text-center text-gray-400 py-12 text-sm">
          {keyword ? `没有找到包含「${query.trim()}」的新闻` : '暂无新闻'}
        </div>
      )}

      {!loading && visible.length > 0 && (
        <div className="flex flex-col gap-3">
          {visible.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
