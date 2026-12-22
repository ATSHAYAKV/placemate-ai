import { useNavigate, useParams } from 'react-router';
import BackLink from '../components/BackLink.jsx';
import Button, { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SelectField from '../components/SelectField.jsx';
import TextAreaField from '../components/TextAreaField.jsx';
import TextField from '../components/TextField.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { createRevision, fetchRevision, listSubjects, updateRevision } from '../services/revisionService.js';
import { getToday } from '../utils/dates.js';
import { PRIORITIES, REVISION_STATUSES } from '../utils/options.js';

const emptyRevision = {
  topic: '', subject: '', revisionDate: '', priority: 'Medium', status: 'Not Started', completedOn: '', description: '',
};

// Used for both adding (/revision/new) and editing (/revision/:id/edit).
export default function RevisionFormPage() {
  const { id } = useParams();
  const heading = id ? 'Edit topic' : 'Add topic';
  usePageTitle(heading);
  const { data, error, reload } = useFetch(async () => {
    const [revision, subjects] = await Promise.all([id ? fetchRevision(id) : emptyRevision, listSubjects()]);
    return { revision, subjects };
  }, id);

  return (
    <>
      <BackLink to="/revision">Revision Planner</BackLink>
      <PageHeader title={heading} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && <RevisionForm id={id} {...data} />}
    </>
  );
}

function RevisionForm({ id, revision, subjects }) {
  const navigate = useNavigate();
  const initialValues = {};
  for (const name of Object.keys(emptyRevision)) initialValues[name] = revision[name] ?? '';

  const { values, field, message, loading, handleSubmit } = useForm({
    initialValues,
    submit: async (data) => {
      if (id) await updateRevision(id, data);
      else await createRevision(data);
      navigate('/revision', { replace: true, state: { notice: id ? 'Changes saved.' : 'Topic added.' } });
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-5">
      {message && <ErrorAlert>{message}</ErrorAlert>}
      <Card>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Topic" required className="sm:col-span-2" {...field('topic')} />
          <TextField label="Subject" hint="For example: SQL or Operating Systems" suggestions={subjects} {...field('subject')} />
          <TextField label="Revision date" type="date" required {...field('revisionDate')} />
          <SelectField label="Priority" options={PRIORITIES} {...field('priority')} />
          <SelectField label="Status" options={REVISION_STATUSES} {...field('status')} />
          {values.status === 'Revised' && (
            <TextField label="Completion date" type="date" max={getToday()} hint="Leave empty to use today." {...field('completedOn')} />
          )}
          <TextAreaField label="Short description" rows={3} className="sm:col-span-2" {...field('description')} />
        </div>
      </Card>
      <div className="flex gap-2.5">
        <Button type="submit" loading={loading}>{id ? 'Save changes' : 'Add topic'}</Button>
        <ButtonLink variant="secondary" to="/revision">Cancel</ButtonLink>
      </div>
    </form>
  );
}
