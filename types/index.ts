export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;       // display name, e.g. "WSJ"
  sourceKey: string;    // filter key, e.g. "wsj"
  publishedAt: string;  // raw date string
  pubDate: number;      // Unix ms for sorting
}

export interface MarketQuote {
  symbol: string;       // e.g. "SPX"
  name: string;         // e.g. "S&P 500"
  price: number;
  change: number;
  changePercent: number;
}

export type SourceKey = 'all' | 'wsj' | 'ft' | 'reuters' | 'cnbc' | 'bloomberg';

export interface ApiNewsResponse {
  items: NewsItem[];
  lastUpdated: string;
  errors?: Record<string, string>;
}

export interface ApiMarketsResponse {
  quotes: MarketQuote[];
  lastUpdated: string;
  error?: string;
}

// Metadata for source badges / tabs
export const SOURCE_META: Record<
  string,
  { label: string; textColor: string; bgColor: string; dotColor: string }
> = {
  all:       { label: '全部',      textColor: '#374151', bgColor: '#F3F4F6', dotColor: '#9CA3AF' },
  wsj:       { label: 'WSJ',       textColor: '#991B1B', bgColor: '#FEF2F2', dotColor: '#EF4444' },
  ft:        { label: 'FT',        textColor: '#9A3412', bgColor: '#FFF7ED', dotColor: '#F97316' },
  reuters:   { label: 'Reuters',   textColor: '#92400E', bgColor: '#FFFBEB', dotColor: '#F59E0B' },
  cnbc:      { label: 'CNBC',      textColor: '#1E3A8A', bgColor: '#EFF6FF', dotColor: '#3B82F6' },
  bloomberg: { label: 'Bloomberg', textColor: '#111827', bgColor: '#F9FAFB', dotColor: '#6B7280' },
};
