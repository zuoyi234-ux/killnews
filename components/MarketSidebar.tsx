'use client';

import { useEffect, useState, useCallback } from 'react';
import { fmtPrice, fmtChg, fmtPct } from '@/lib/utils';
import type { MarketQuote, ApiMarketsResponse } from '@/types';

const REFRESH_MS = 60 * 1000;

export default function MarketSidebar() {
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch_ = useCallback(async () => {
    try {
      const res = await fetch('/api/markets');
      if (!res.ok) return;
      const data: ApiMarketsResponse = await res.json();
      if (data.quotes.length > 0) setQuotes(data.quotes);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch_();
    const id = setInterval(fetch_, REFRESH_MS);
    return () => clearInterval(id);
  }, [fetch_]);

  return (
    <aside className="bg-white rounded-lg border border-gray-100 p-4 sticky top-16">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Markets</h2>

      {loading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse flex justify-between">
              <div className="h-4 w-16 bg-gray-100 rounded" />
              <div className="h-4 w-20 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && quotes.length === 0 && (
        <p className="text-xs text-gray-400">Market data unavailable</p>
      )}

      {!loading && quotes.length > 0 && (
        <div className="flex flex-col divide-y divide-gray-50">
          {quotes.map((q) => {
            const up = q.changePercent >= 0;
            const color = up ? 'text-green-600' : 'text-red-500';
            return (
              <div key={q.symbol} className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-gray-800">{q.symbol}</div>
                  <div className="text-[11px] text-gray-400 leading-tight">{q.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-gray-900 tabular-nums">
                    {fmtPrice(q.price, q.symbol)}
                  </div>
                  <div className={`text-[11px] tabular-nums ${color}`}>
                    {fmtChg(q.change)} ({fmtPct(q.changePercent)})
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[10px] text-gray-300 mt-3">15-min delayed · Yahoo Finance</p>
    </aside>
  );
}
