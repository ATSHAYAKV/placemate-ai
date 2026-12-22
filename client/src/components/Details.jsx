// A list of labels and values. Pass rows as [label, value] pairs.
export default function Details({ rows }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-3 text-sm">
          <dt className="text-muted">{label}</dt>
          <dd className={`min-w-0 break-words ${value ? 'font-medium' : 'text-muted'}`}>{value || 'Not added'}</dd>
        </div>
      ))}
    </dl>
  );
}
