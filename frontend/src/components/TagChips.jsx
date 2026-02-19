export default function TagChips({ tags = [], activeTag, onSelect, onClear }) {
  if (!tags.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={onClear}
        className={[
          "text-xs rounded-full border px-3 py-1",
          !activeTag ? "bg-black text-white border-black" : "bg-white hover:bg-gray-50"
        ].join(" ")}
      >
        All
      </button>

      {tags.slice(0, 20).map((t) => (
        <button
          key={t}
          onClick={() => onSelect(t)}
          className={[
            "text-xs rounded-full border px-3 py-1",
            activeTag === t ? "bg-black text-white border-black" : "bg-white hover:bg-gray-50"
          ].join(" ")}
        >
          #{t}
        </button>
      ))}
    </div>
  );
}
