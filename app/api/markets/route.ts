import { NextResponse } from 'next/server';
import type { MarketQuote } from '@/types';

const SYMBOLS = [
  { symbol: '^GSPC',    name: 'S&P 500',     display: 'SPX' },
  { symbol: '^NDX',     name: 'Nasdaq 100',  display: 'NDX' },
  { symbol: '^TNX',     name: '10Y Treasury', display: '10Y UST' },
  { symbol: 'DX-Y.NYB', name: 'US Dollar',   display: 'DXY' },
  { symbol: 'BZ=F',     name: 'Brent Crude', display: 'Brent' },
  { symbol: 'GC=F',     name: 'Gold',        display: 'Gold' },
];

export const dynamic = 'force-dynamic';

export async function GET() {
  const syms = SYMBOLS.map((s) => s.symbol).join(',');
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?formatted=false&symbols=${syms}`;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8_000),
    });

    if (!res.ok) throw new Error(`Yahoo Finance HTTP ${res.status}`);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = await res.json();
    const results = data?.quoteResponse?.result ?? [];

    const quotes: MarketQuote[] = SYMBOLS.map((meta) => {
      const q = results.find((r: { symbol: string }) => r.symbol === meta.symbol);
      return {
        symbol: meta.display,
        name: meta.name,
        price: q?.regularMarketPrice ?? 0,
        change: q?.regularMarketChange ?? 0,
        changePercent: q?.regularMarketChangePercent ?? 0,
      };
    });

    return NextResponse.json(
      { quotes, lastUpdated: new Date().toISOString() },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } }
    );
  } catch (err) {
    return NextResponse.json(
      { quotes: [], lastUpdated: new Date().toISOString(), error: (err as Error).message },
      { status: 200 }
    );
  }
}
