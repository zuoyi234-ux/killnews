export default function Header({ lastUpdated }: { lastUpdated: string | null }) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-gray-900 tracking-tight">Financial News</span>
        <span className="text-xs text-gray-400 hidden sm:inline">Markets &amp; Business</span>
      </div>
      {lastUpdated && (
        <span className="text-xs text-gray-400">
          Updated {new Date(lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
    </header>
  );
}
