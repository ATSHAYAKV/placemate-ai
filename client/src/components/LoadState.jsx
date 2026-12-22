import { LoaderCircle } from 'lucide-react';
import Button from './Button.jsx';
import Card from './Card.jsx';

export function Loading({ label = 'Loading' }) {
  return (
    <div role="status" className="grid place-items-center py-20">
      <LoaderCircle className="size-6 animate-spin text-brand-700" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <Card className="text-center">
      <div role="alert">
        <p className="font-semibold">{error.status === 404 ? 'Not found' : 'This could not be loaded'}</p>
        <p className="mt-1 text-sm text-muted">{error.message}</p>
      </div>
      {error.status !== 404 && <Button variant="secondary" onClick={onRetry} className="mt-4">Try again</Button>}
    </Card>
  );
}
