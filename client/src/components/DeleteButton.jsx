import { Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { readApiError } from '../services/api.js';
import Button from './Button.jsx';
import ErrorAlert from './ErrorAlert.jsx';
import { iconButtonStyle } from './IconLink.jsx';

// A delete button that asks for confirmation first.
// Pass `iconLabel` to show only an icon, for use inside lists.
export default function DeleteButton({ title, description, onDelete, iconLabel }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function confirm() {
    setLoading(true);
    setMessage('');
    try {
      await onDelete();
    } catch (error) {
      setMessage(readApiError(error).message);
      setLoading(false);
    }
  }

  return (
    <>
      {iconLabel ? (
        <button type="button" aria-label={iconLabel} title="Delete" onClick={() => dialogRef.current.showModal()} className={iconButtonStyle}>
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      ) : (
        <Button variant="secondary" onClick={() => dialogRef.current.showModal()}>
          <Trash2 className="size-4" aria-hidden="true" />
          Delete
        </Button>
      )}
      <dialog ref={dialogRef} aria-labelledby={titleId}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl p-6 text-ink backdrop:bg-ink/40">
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
        <p className="mt-1.5 text-sm text-muted">{description}</p>
        {message && <div className="mt-4"><ErrorAlert>{message}</ErrorAlert></div>}
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => dialogRef.current.close()}>Cancel</Button>
          <Button variant="danger" loading={loading} onClick={confirm}>Delete</Button>
        </div>
      </dialog>
    </>
  );
}
