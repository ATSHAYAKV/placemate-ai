import { useFetch } from '../../hooks/useFetch.js';
import { createRevisions, listTopicNames } from '../../services/revisionService.js';
import { COMMON_TOPICS } from '../../utils/commonTopics.js';
import { getToday } from '../../utils/dates.js';
import Button from '../Button.jsx';
import ErrorAlert from '../ErrorAlert.jsx';
import FormDialog from '../FormDialog.jsx';
import { Loading } from '../LoadState.jsx';
import SelectField from '../SelectField.jsx';
import TextField from '../TextField.jsx';

// Adds several common interview topics to the Revision Planner with one date.
export default function CommonTopicsButton({ onChange }) {
  return (
    <FormDialog
      title="Add common topics"
      description="Choose a few you can really revise by that date."
      submitLabel="Add topics"
      initialValues={{ subject: Object.keys(COMMON_TOPICS)[0], topics: [], revisionDate: getToday() }}
      submit={async (values) => {
        const { items, skipped } = await createRevisions(values);
        const added = `${items.length} ${items.length === 1 ? 'topic' : 'topics'} added.`;
        onChange(skipped.length > 0 ? `${added} ${skipped.length} already in your planner.` : added);
      }}
      trigger={(open) => <Button variant="secondary" onClick={open}>Add common topics</Button>}
    >
      {(form) => <TopicPicker form={form} />}
    </FormDialog>
  );
}

function TopicPicker({ form: { field, values, setValue } }) {
  const { data: existing, error } = useFetch(listTopicNames);
  if (error) return <ErrorAlert>{error.message}</ErrorAlert>;
  if (!existing) return <Loading label="Loading your topics" />;

  const saved = new Set(existing.map((name) => name.toLowerCase()));
  const topicsError = field('topics').error;
  const toggle = (topic, isChosen) =>
    setValue('topics', isChosen ? [...values.topics, topic] : values.topics.filter((name) => name !== topic));

  return (
    <>
      <SelectField label="Subject" options={Object.keys(COMMON_TOPICS)} {...field('subject')}
        onChange={({ target }) => { setValue('subject', target.value); setValue('topics', []); }} />
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Topics <span className="text-muted">({values.topics.length} chosen)</span></legend>
        {topicsError && <p className="mb-1 text-sm text-danger-700">{topicsError}</p>}
        <div className="max-h-60 overflow-y-auto rounded-xl border border-line px-3.5 py-1">
          {COMMON_TOPICS[values.subject].map((topic) => {
            const isSaved = saved.has(topic.toLowerCase());
            return (
              <label key={topic} className={`flex min-h-10 items-center gap-3 text-sm ${isSaved ? 'text-muted' : ''}`}>
                <input type="checkbox" disabled={isSaved} checked={isSaved || values.topics.includes(topic)}
                  onChange={({ target }) => toggle(topic, target.checked)} className="size-5 shrink-0 accent-brand-700" />
                <span className="min-w-0 flex-1 break-words">{topic}</span>
                {isSaved && <span className="shrink-0">Already added</span>}
              </label>
            );
          })}
        </div>
      </fieldset>
      <TextField label="Revision date" type="date" required {...field('revisionDate')} />
    </>
  );
}
