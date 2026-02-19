export default function EmptyState({ title, desc, action }) {
    return (
      <div className="rounded-3xl border bg-white p-10 text-center shadow-sm">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-gray-600">{desc}</p>
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    );
  }
  