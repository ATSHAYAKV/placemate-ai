import { CircleCheck } from 'lucide-react';
import ErrorAlert from './ErrorAlert.jsx';

// Shows the message from useNotice().
export default function Notice({ notice }) {
  return (
    <>
      <div role="status">
        {notice?.type === 'success' && (
          <p className="mb-5 flex gap-2.5 rounded-xl bg-brand-50 px-3.5 py-3 text-sm text-brand-700">
            <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{notice.text}</span>
          </p>
        )}
      </div>
      {notice?.type === 'error' && <div className="mb-5"><ErrorAlert>{notice.text}</ErrorAlert></div>}
    </>
  );
}
