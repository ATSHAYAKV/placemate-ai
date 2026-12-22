export default function FilterButton({ label, count, active, onClick }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium ${
        active ? 'border-brand-700 bg-brand-50 text-brand-700' : 'border-line bg-surface text-muted hover:text-ink'
      }`}>
      {label}
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </button>
  );
}
