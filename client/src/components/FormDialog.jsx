import { useEffect, useId, useRef, useState } from 'react';
import { useForm } from '../hooks/useForm.js';
import Button from './Button.jsx';
import ErrorAlert from './ErrorAlert.jsx';

// A button that opens a small form.
// `trigger` receives a function that opens it, `children` receives the form helpers:
//   <FormDialog trigger={(open) => <Button onClick={open}>Edit</Button>} ...>
//     {({ field }) => <TextField label="Minutes" {...field('minutes')} />}
//   </FormDialog>
export default function FormDialog({ trigger, ...formProps }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {trigger(() => setIsOpen(true))}
      {isOpen && <Dialog {...formProps} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function Dialog({ title, description, submitLabel = 'Save', initialValues, submit, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const form = useForm({
    initialValues,
    submit: async (values) => {
      await submit(values);
      dialogRef.current?.close();
    },
  });

  useEffect(() => { dialogRef.current.showModal(); }, []);

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby={titleId}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl p-6 text-ink backdrop:bg-ink/40">
      <form onSubmit={form.handleSubmit} noValidate>
        <h2 id={titleId} className="text-lg font-semibold break-words">{title}</h2>
        {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
        <div className="mt-5 space-y-5">
          {form.message && <ErrorAlert>{form.message}</ErrorAlert>}
          {children(form)}
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => dialogRef.current.close()}>Cancel</Button>
          <Button type="submit" loading={form.loading}>{submitLabel}</Button>
        </div>
      </form>
    </dialog>
  );
}
