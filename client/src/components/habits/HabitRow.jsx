import { CircleCheck, Circle, Undo2 } from 'lucide-react';
import { deleteRecord, saveRecord } from '../../services/habitService.js';
import { formatMinutes } from '../../utils/dates.js';
import Button from '../Button.jsx';
import DeleteButton from '../DeleteButton.jsx';
import FormDialog from '../FormDialog.jsx';
import MarkDoneButton from '../MarkDoneButton.jsx';
import Tag from '../Tag.jsx';
import TextAreaField from '../TextAreaField.jsx';
import TextField from '../TextField.jsx';

// One habit on one day. `record` is empty until something is entered.
export default function HabitRow({ habit, date, onChange, onError }) {
  const { id, name, category, description, dailyTarget, status, record } = habit;
  const isCompleted = Boolean(record?.completed);
  const StateIcon = isCompleted ? CircleCheck : Circle;

  // One click counts the daily target as the time spent, unless a time was already entered.
  const minutesToSave = record?.minutes || dailyTarget;
  const complete = () => saveRecord(id, date, { completed: true, minutes: minutesToSave, note: record?.note });

  async function clearEntry() {
    await deleteRecord(id, date);
    onChange(`Entry for "${name}" removed.`);
  }

  return (
    <li className={`flex flex-col gap-4 p-4 sm:px-6 md:flex-row md:items-center ${isCompleted ? 'bg-brand-50/60' : ''}`}>
      <div className="flex min-w-0 flex-1 gap-3">
        <StateIcon className={`mt-0.5 size-5 shrink-0 ${isCompleted ? 'text-brand-700' : 'text-muted/60'}`} aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="font-semibold break-words">{name}</h3>
          <p className="mt-0.5 text-sm break-words text-muted">{category}</p>
          {description && <p className="mt-1.5 text-sm break-words">{description}</p>}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Tag tone={isCompleted ? 'brand' : 'neutral'}>{isCompleted ? 'Completed' : 'Pending'}</Tag>
            <span className="text-sm tabular-nums">{formatMinutes(record?.minutes ?? 0)} of {formatMinutes(dailyTarget)}</span>
            {status !== 'Active' && <Tag>{status} habit</Tag>}
          </div>
          {record?.note && <p className="mt-2 text-sm break-words whitespace-pre-wrap text-muted">Note: {record.note}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pl-8 md:pl-0">
        {!isCompleted && (
          <MarkDoneButton label={`Complete ${name}`} save={complete} onChange={() => onChange(`"${name}" completed.`)} onError={onError}>
            {record?.minutes ? 'Complete' : `Complete, ${formatMinutes(dailyTarget)}`}
          </MarkDoneButton>
        )}
        <RecordDialog habit={habit} date={date} onChange={onChange} />
        {/* A note cannot be typed back from memory, so removing one asks first. */}
        {record && (record.note ? (
          <DeleteButton iconLabel={`Remove entry for ${name}`} title="Remove this entry?"
            description="Its time and note are removed. The habit itself stays." onDelete={clearEntry} />
        ) : (
          <MarkDoneButton icon={Undo2} label={`Undo ${name}`} save={clearEntry} onChange={() => {}} onError={onError}>Undo</MarkDoneButton>
        ))}
      </div>
    </li>
  );
}

function RecordDialog({ habit, date, onChange }) {
  const { id, name, dailyTarget, record } = habit;
  return (
    <FormDialog
      title={name}
      description={`Daily target: ${formatMinutes(dailyTarget)}`}
      initialValues={{ minutes: record?.minutes || '', note: record?.note ?? '', completed: Boolean(record?.completed) }}
      submit={async (values) => {
        await saveRecord(id, date, values);
        onChange(`Progress for "${name}" saved.`);
      }}
      trigger={(open) => (
        <Button variant="secondary" onClick={open} aria-label={`${record ? 'Edit entry for' : 'Log time for'} ${name}`}>
          {record ? 'Edit' : 'Log time'}
        </Button>
      )}
    >
      {({ field, values, setValue }) => (
        <>
          <TextField label="Time spent (minutes)" inputMode="numeric" {...field('minutes')}
            onChange={({ target }) => {
              setValue('minutes', target.value);
              if (Number(target.value) >= dailyTarget) setValue('completed', true); // target reached
            }} />
          <TextAreaField label="Note" rows={2} {...field('note')} />
          <label className="flex min-h-10 items-center gap-2.5 text-sm font-medium">
            <input type="checkbox" checked={values.completed} onChange={({ target }) => setValue('completed', target.checked)} className="size-5 accent-brand-700" />
            Completed
          </label>
        </>
      )}
    </FormDialog>
  );
}
