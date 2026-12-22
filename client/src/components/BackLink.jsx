import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

export default function BackLink({ to, children }) {
  return (
    <Link to={to} className="mb-4 inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden="true" />
      {children}
    </Link>
  );
}
