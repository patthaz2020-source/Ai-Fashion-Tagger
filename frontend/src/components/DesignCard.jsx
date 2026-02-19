import { useMemo } from "react";

export default function DesignCard({ design, onTagClick }) {
  const tags = useMemo(() => design?.top_labels || [], [design]);

  return (
    <div className="mb-4 break-inside-avoid">
      <div className="rounded-2xl border bg-white shadow-sm overflow-hidden hover:shadow-md transition">
        <div className="bg-gray-100">
          <img
            src={`http://127.0.0.1:8000${design.image_url}`}
            alt={design.title || "Design"}
            className="w-full h-auto object-cover"
            loading="lazy"
          />
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold truncate">
                {design.title || "Untitled Design"}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Designer ID: {design.designer_id}
              </p>
            </div>
          </div>

          {tags?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.slice(0, 8).map((t) => (
                <button
                  key={t}
                  onClick={() => onTagClick?.(t)}
                  className="text-xs rounded-full border bg-white px-3 py-1 hover:bg-gray-50"
                  title={`Filter by ${t}`}
                >
                  #{t}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
