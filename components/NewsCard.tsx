import { relativeTime } from '@/lib/utils';
import { SOURCE_META } from '@/types';
import type { NewsItem } from '@/types';

export default function NewsCard({ item }: { item: NewsItem }) {
  const meta = SOURCE_META[item.sourceKey] ?? SOURCE_META['all'];

  return (
    <article className="bg-white rounded-lg border border-gray-100 p-4 hover:border-gray-300 hover:shadow-sm transition-all">
      <div className="flex items-center gap-2 mb-2">
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold"
          style={{ color: meta.textColor, backgroundColor: meta.bgColor }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: meta.dotColor }} />
          {item.source}
        </span>
        <span className="text-xs text-gray-400">{relativeTime(item.pubDate)}</span>
      </div>

      <a
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        className="block group"
      >
        <h3 className="text-sm font-semibold text-gray-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2 mb-1">
          {item.title}
        </h3>
        {item.summary && (
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{item.summary}</p>
        )}
      </a>
    </article>
  );
}
