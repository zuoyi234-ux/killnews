import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Financial News',
  description: 'Real-time financial news from WSJ, FT, Reuters, CNBC, Bloomberg',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
