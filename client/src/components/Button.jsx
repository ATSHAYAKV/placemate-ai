import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-70';

const styles = {
  primary: 'bg-brand-700 text-white hover:bg-brand-600',
  secondary: 'border border-line bg-surface text-ink hover:bg-canvas',
  danger: 'bg-danger-700 text-white hover:opacity-90',
};

export default function Button({ variant = 'primary', loading = false, className = '', children, ...props }) {
  return (
    <button type="button" disabled={loading} className={`${base} ${styles[variant]} ${className}`} {...props}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

// Looks like a button, but goes to another page of the app.
export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <Link className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

// Looks like a button, but opens another website in a new tab.
export function ExternalButton({ variant = 'primary', className = '', ...props }) {
  return <a target="_blank" rel="noopener noreferrer" className={`${base} ${styles[variant]} ${className}`} {...props} />;
}
