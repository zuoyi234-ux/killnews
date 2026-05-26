import { NextResponse } from 'next/server';
import { XMLParser } from 'fast-xml-parser';
import { cleanHtml } from '@/lib/utils';
import type { NewsItem } from '@/types';

/* ── Source list ──────────────────────────────────────────────── */
const RSS_SOURCES = [
  { key: 'wsj',     name: 'WSJ',            url: 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml' },
  { key: 'ft',      name: 'Financial Times', url: 'https://www.ft.com/rss/home/us' },
  { key: 'reuters', name: 'Reuters',         url: 'https://feeds.reuters.com/reuters/businessNews' },
  { key: 'cnbc',    name: 'CNBC',            url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10001147' },
] as const;

// Bloomberg routed through free rss2json proxy
const BLOOMBERG_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=' +
  encodeURIComponent('https://feeds.bloomberg.com/markets/news.rss');

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ' +
  'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

/* ── XML helpers ──────────────────────────────────────────────── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toStr = (v: any): string => {
  if (!v) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  return v['#text'] ?? v['#cdata'] ?? v._ ?? '';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toLink = (v: any): string => {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) {
    const alt = v.find((x) => x?.['@_rel'] === 'alternate');
    return alt?.['@_href'] ?? v[0]?.['@_href'] ?? '';
  }
  return v['@_href'] ?? toStr(v);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getItems = (p: any): any[] => {
  const raw = p?.rss?.channel?.item ?? p?.feed?.entry ?? null;
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
};

/* ── Fetch one RSS source ─────────────────────────────────────── */
async function fetchRSS(src: { key: string; name: string; url: string }): Promise<NewsItem[]> {
  const res = await fetch(src.url, {
    headers: { 'User-Agent': UA, Accept: 'application/rss+xml,application/xml,*/*' },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    cdataPropName: '#cdata',
    parseAttributeValue: false,
    trimValues: true,
  });
  const parsed = parser.parse(await res.text());
  const items = getItems(parsed);

  return items
    .slice(0, 25)
    .map((item, i): NewsItem => {
      const title   = cleanHtml(toStr(item.title));
      const link    = toLink(item.link);
      const rawBody = item['content:encoded'] ?? item.description ?? item.summary ?? item.content ?? '';
      const summary = cleanHtml(toStr(rawBody)).slice(0, 240);
      const rawDate = toStr(item.pubDate ?? item.published ?? item.updated ?? item.date ?? '');
      const pubDate = rawDate ? (new Date(rawDate).getTime() || Date.now()) : Date.now();

      return {
        id: `${src.key}-${i}-${pubDate}`,
        title,
        summary,
        link,
        source: src.name,
        sourceKey: src.key,
        publishedAt: rawDate,
        pubDate,
      };
    })
    .filter((n) => n.title.length > 0);
}

/* ── Bloomberg via rss2json ───────────────────────────────────── */
async function fetchBloomberg(): Promise<NewsItem[]> {
  const res = await fetch(BLOOMBERG_URL, { signal: AbortSignal.timeout(8_000) });
  if (!res.ok) throw new Error(`rss2json HTTP ${res.status}`);

  const data = await res.json();
  if (data.status !== 'ok') throw new Error('Bloomberg feed unavailable');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data.items as any[])
    .slice(0, 25)
    .map((item, i): NewsItem => {
      const pubDate = new Date(item.pubDate ?? '').getTime() || Date.now();
      return {
        id: `bloomberg-${i}-${pubDate}`,
        title:       item.title ?? '',
        summary:     cleanHtml(item.description ?? '').slice(0, 240),
        link:        item.link ?? '',
        source:      'Bloomberg',
        sourceKey:   'bloomberg',
        publishedAt: item.pubDate ?? '',
        pubDate,
      };
    })
    .filter((n) => n.title.length > 0);
}

/* ── Route handler ────────────────────────────────────────────── */
export const dynamic = 'force-dynamic';

export async function GET() {
  const settled = await Promise.allSettled([
    ...RSS_SOURCES.map(fetchRSS),
    fetchBloomberg(),
  ]);

  const allItems: NewsItem[] = [];
  const errors: Record<string, string> = {};
  const keys = [...RSS_SOURCES.map((s) => s.key), 'bloomberg'];

  settled.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      allItems.push(...r.value);
    } else {
      errors[keys[i]] = (r.reason as Error)?.message ?? 'unknown';
      console.warn(`[news] ${keys[i]}:`, errors[keys[i]]);
    }
  });

  allItems.sort((a, b) => b.pubDate - a.pubDate);

  return NextResponse.json(
    { items: allItems, lastUpdated: new Date().toISOString(), ...(Object.keys(errors).length && { errors }) },
    { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800' } }
  );
}
