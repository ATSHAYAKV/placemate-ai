import { CalendarClock } from 'lucide-react';
import { useRef, useState } from 'react';
import { readApiError } from '../services/api.js';
import { rescheduleRevision } from '../services/revisionService.js';
import Button from './Button.jsx';
import ErrorAlert from './ErrorAlert.jsx';

export default function RescheduleButton({ revision, onChange }) {
  const dialogRef = useRef(null);
  const [date, setDate] = useState(revision.revisionDate);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  function open() {
    setDate(revision.revisionDate);
    setMessage('');
    dialogRef.current.showModal();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const updated = await rescheduleRevision(revision.id, date);
      dialogRef.current?.close();
      onChange(updated);
    } catch (error) {
      const { fields, message: text } = readApiError(error);
      setMessage(fields.revisionDate || text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={open} aria-label={`Reschedule ${revision.topic}`}>
        <CalendarClock className="size-4" aria-hidden="true" />
        Reschedule
      </Button>
      <dialog ref={dialogRef} aria-label={`Reschedule ${revision.topic}`}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl p-6 text-ink backdrop:bg-ink/40">
        <form onSubmit={handleSubmit} noValidate>
          <h2 className="text-lg font-semibold">Reschedule</h2>
          <p className="mt-1.5 text-sm break-words text-muted">Choose a new date to revise {revision.topic}.</p>
          <label className="mt-4 block text-sm font-medium">
            New date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line px-3.5 text-base sm:text-sm" />
          </label>
          {message && <div className="mt-4"><ErrorAlert>{message}</ErrorAlert></div>}
          <div className="mt-6 flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => dialogRef.current.close()}>Cancel</Button>
            <Button type="submit" loading={loading}>Save date</Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
