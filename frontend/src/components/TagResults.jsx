export default function TagResults({ topTags }) {
    if (!topTags?.length) return null;
  
    // sort descending by score
    const sorted = [...topTags].sort((a, b) => b.score - a.score);
  
    return (
      <section className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Top Predicted Tags</h3>
          <span className="text-xs text-gray-500">
            Showing {sorted.length} tags
          </span>
        </div>
  
        {/* Chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          {sorted.map((t) => (
            <span
              key={t.label}
              className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-sm shadow-sm"
            >
              <span className="font-medium">{t.label}</span>
              <span className="text-gray-500">{Math.round(t.score * 100)}%</span>
            </span>
          ))}
        </div>
  
        {/* Confidence bars */}
        <div className="space-y-3">
          {sorted.map((t) => {
            const pct = Math.round(t.score * 100);
            return (
              <div key={t.label} className="rounded-lg border bg-white p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">{t.label}</p>
                  <p className="text-sm text-gray-600">{pct}%</p>
                </div>
  
                <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-gray-900"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
  