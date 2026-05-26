'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import NewsFeed from '@/components/NewsFeed';
import MarketSidebar from '@/components/MarketSidebar';

export default function HomePage() {
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header lastUpdated={lastUpdated} />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* News feed — takes remaining width */}
          <div className="flex-1 min-w-0">
            <NewsFeed onLastUpdated={setLastUpdated} />
          </div>

          {/* Market sidebar — fixed width, hidden on small screens */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <MarketSidebar />
          </div>
        </div>
      </main>
    </div>
  );
}
