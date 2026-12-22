import { ListChecks, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from '../../hooks/useForm.js';
import { readApiError } from '../../services/api.js';
import { addPrepItems, removePrepItem, setPrepItemDone } from '../../services/applicationService.js';
import { SUGGESTED_PREP } from '../../utils/options.js';
import Button from '../Button.jsx';
import Card from '../Card.jsx';
import { CardLink } from '../DashboardParts.jsx';
import EmptyState from '../EmptyState.jsx';
import ErrorAlert from '../ErrorAlert.jsx';
import { iconButtonStyle } from '../IconLink.jsx';
import MarkDoneButton from '../MarkDoneButton.jsx';
import TextField from '../TextField.jsx';

// The interview checklist of one application.
export default function PrepCard({ application, onChange }) {
  const [message, setMessage] = useState('');
  const { id, prepItems } = application;
  const done = prepItems.filter((item) => item.done).length;

  function handleChange(updated) {
    setMessage('');
    onChange(updated);
  }

  return (
    <Card title="Prepare" action={prepItems.length > 0 && <span className="text-sm text-muted">{done} of {prepItems.length} done</span>}>
      {message && <div className="mb-4"><ErrorAlert>{message}</ErrorAlert></div>}
      {prepItems.length === 0 ? (
        <>
          <EmptyState icon={ListChecks} title="No checklist yet">Keep track of what to do before this interview.</EmptyState>
          <div className="mt-5">
            <MarkDoneButton icon={ListChecks} label="Add suggested items" save={() => addPrepItems(id, SUGGESTED_PREP)}
              onChange={handleChange} onError={setMessage}>
              Add suggested items
            </MarkDoneButton>
          </div>
        </>
      ) : (
        <ul className="-mt-2 divide-y divide-line">
          {prepItems.map((item) => (
            <PrepItem key={item.id} applicationId={id} item={item} onChange={handleChange} onError={setMessage} />
          ))}
        </ul>
      )}
      <AddItemForm applicationId={id} onChange={handleChange} />
      <p className="mt-4 text-sm text-muted">
        Your reusable HR answers are in <CardLink to="/interview">Interview Prep</CardLink>.
      </p>
    </Card>
  );
}

function PrepItem({ applicationId, item, onChange, onError }) {
  const [saving, setSaving] = useState(null); // 'done' or 'remove' while that is being saved
  const checked = saving === 'done' ? !item.done : item.done; // show the new state straight away

  async function run(action, save) {
    setSaving(action);
    try {
      onChange(await save());
    } catch (error) {
      onError(readApiError(error).message);
    } finally {
      setSaving(null);
    }
  }

  return (
    <li className="flex items-center gap-2">
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3 py-2 text-sm">
        <input type="checkbox" checked={checked} disabled={saving !== null} className="size-5 shrink-0 accent-brand-700"
          onChange={() => run('done', () => setPrepItemDone(applicationId, item.id, !item.done))} />
        <span className={`min-w-0 break-words ${checked ? 'text-muted line-through' : ''}`}>{item.text}</span>
      </label>
      <button type="button" aria-label={`Remove ${item.text}`} title="Remove" disabled={saving !== null} className={`-mr-3 ${iconButtonStyle}`}
        onClick={() => run('remove', () => removePrepItem(applicationId, item.id))}>
        <X className="size-4" aria-hidden="true" />
      </button>
    </li>
  );
}

function AddItemForm({ applicationId, onChange }) {
  const { field, values, setValue, message, loading, handleSubmit } = useForm({
    initialValues: { items: '' },
    submit: async ({ items }) => {
      onChange(await addPrepItems(applicationId, [items]));
      setValue('items', '');
    },
  });
  const input = field('items');

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 flex items-start gap-2.5 border-t border-line pt-4">
      {/* Errors without a field, such as a lost connection, are shown under the input too. */}
      <TextField label="Add your own item" className="flex-1" maxLength={120} {...input} error={input.error || message} />
      <Button type="submit" variant="secondary" loading={loading} disabled={loading || !values.items.trim()} className="mt-[1.625rem]">Add</Button>
    </form>
  );
}
