import { Link } from 'react-router';

export const iconButtonStyle =
  'grid size-11 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-canvas hover:text-ink';

// A link shown as an icon. `label` describes it for screen readers.
export default function IconLink({ to, icon: Icon, label, title }) {
  return (
    <Link to={to} aria-label={label} title={title} className={iconButtonStyle}>
      <Icon className="size-4" aria-hidden="true" />
    </Link>
  );
}
