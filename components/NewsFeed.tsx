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

  const visible = activeSource === 'all'
    ? items
    : items.filter((n) => n.sourceKey === activeSource);

  return (
    <div className="flex flex-col gap-4">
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
        <div className="text-center text-gray-400 py-12 text-sm">No articles found.</div>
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
