import { Link } from 'react-router';

// Small pieces shared by the dashboard cards.

export function ItemList({ items }) {
  return (
    <ul className="-my-3 divide-y divide-line">
      {items.map(({ key, to, title, subtitle, note, tag }) => (
        <li key={key} className="flex items-start justify-between gap-3 py-3">
          <div className="min-w-0">
            <Link to={to} className="font-medium break-words hover:text-brand-700 hover:underline">{title}</Link>
            <p className="text-sm break-words text-muted">{subtitle}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 text-sm text-muted">
            {tag}
            {note}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CardLink({ to, children }) {
  return <Link to={to} className="text-sm font-semibold text-brand-700 hover:underline">{children}</Link>;
}

export function Stat({ label, value }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}
