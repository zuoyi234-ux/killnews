'use client';

import { SOURCE_META } from '@/types';
import type { SourceKey } from '@/types';

const TABS: SourceKey[] = ['all', 'wsj', 'ft', 'reuters', 'cnbc', 'bloomberg'];

export default function SourceTabs({
  active,
  onChange,
}: {
  active: SourceKey;
  onChange: (k: SourceKey) => void;
}) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {TABS.map((key) => {
        const meta = SOURCE_META[key];
        const isActive = key === active;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            style={
              isActive
                ? { color: meta.textColor, backgroundColor: meta.bgColor }
                : {}
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              isActive
                ? 'shadow-sm'
                : 'text-gray-500 bg-white border border-gray-200 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: isActive ? meta.dotColor : '#D1D5DB' }}
            />
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
