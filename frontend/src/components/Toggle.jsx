export default function Toggle({ label, enabled, onChange, description }) {
    return (
      <div className="mt-6 flex items-start justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm">
        <div>
          <p className="font-medium">{label}</p>
          {description && <p className="text-sm text-gray-600">{description}</p>}
        </div>
  
        <button
          type="button"
          onClick={() => onChange(!enabled)}
          className={[
            "relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition",
            enabled ? "bg-gray-900" : "bg-gray-300",
          ].join(" ")}
          aria-pressed={enabled}
        >
          <span
            className={[
              "inline-block h-5 w-5 transform rounded-full bg-white shadow transition",
              enabled ? "translate-x-5" : "translate-x-1",
            ].join(" ")}
          />
        </button>
      </div>
    );
  }
  