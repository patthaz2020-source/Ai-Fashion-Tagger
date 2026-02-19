import { useMemo, useState } from "react";

export default function RawProbtable({ raw }) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const labels = raw?.labels || [];
    const scores = raw?.scores || [];
    const r = labels.map((label, i) => ({
      label,
      score: Number(scores[i] ?? 0),
    }));

    // sort desc
    r.sort((a, b) => b.score - a.score);

    const qq = q.trim().toLowerCase();
    if (!qq) return r;
    return r.filter((x) => x.label.toLowerCase().includes(qq));
  }, [raw, q]);

  if (!raw?.labels?.length) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Raw Probabilities</h3>
        <div className="w-64">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search label..."
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Label</th>
              <th className="p-3 text-left w-44">Confidence</th>
              <th className="p-3 text-right w-28">%</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const pct = Math.round(r.score * 100);
              return (
                <tr key={r.label} className="border-t">
                  <td className="p-3">{r.label}</td>
                  <td className="p-3">
                    <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-black"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </td>
                  <td className="p-3 text-right text-gray-700">{pct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Showing {rows.length} labels (sorted by confidence).
      </p>
    </div>
  );
}
