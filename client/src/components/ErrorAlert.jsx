import { CircleAlert } from 'lucide-react';

export default function ErrorAlert({ children }) {
  return (
    <div role="alert" className="flex gap-2.5 rounded-xl bg-danger-50 px-3.5 py-3 text-sm text-danger-700">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
