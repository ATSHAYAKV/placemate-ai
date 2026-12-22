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
import { createResource, fetchResource, listTopics, updateResource } from '../services/resourceService.js';
import { DIFFICULTIES, RESOURCE_STATUSES, RESOURCE_TYPES } from '../utils/options.js';

const emptyResource = {
  url: '', title: '', type: 'YouTube video', topic: '', difficulty: 'Beginner', status: 'Not Started', description: '',
};

// Used for both adding (/learning/new) and editing (/learning/:id/edit).
export default function ResourceFormPage() {
  const { id } = useParams();
  const heading = id ? 'Edit resource' : 'Add resource';
  usePageTitle(heading);
  const { data, error, reload } = useFetch(async () => {
    const [resource, topics] = await Promise.all([id ? fetchResource(id) : emptyResource, listTopics()]);
    return { resource, topics };
  }, id);

  return (
    <>
      <BackLink to="/learning">Learning Library</BackLink>
      <PageHeader title={heading} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && <ResourceForm id={id} {...data} />}
    </>
  );
}

function ResourceForm({ id, resource, topics }) {
  const navigate = useNavigate();
  const initialValues = {};
  for (const name of Object.keys(emptyResource)) initialValues[name] = resource[name];

  const { field, message, loading, handleSubmit } = useForm({
    initialValues,
    submit: async (values) => {
      if (id) await updateResource(id, values);
      else await createResource(values);
      navigate('/learning', { replace: true, state: { notice: id ? 'Changes saved.' : 'Resource added.' } });
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-5">
      {message && <ErrorAlert>{message}</ErrorAlert>}
      <Card>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Link" type="url" required placeholder="https://" className="sm:col-span-2" {...field('url')} />
          <TextField label="Title" required className="sm:col-span-2" {...field('title')} />
          <SelectField label="Type" options={RESOURCE_TYPES} {...field('type')} />
          <TextField label="Topic" hint="For example: React or DBMS" suggestions={topics} {...field('topic')} />
          <SelectField label="Difficulty" options={DIFFICULTIES} {...field('difficulty')} />
          <SelectField label="Status" options={RESOURCE_STATUSES} {...field('status')} />
          <TextAreaField label="Short description" rows={3} className="sm:col-span-2" {...field('description')} />
        </div>
      </Card>
      <div className="flex gap-2.5">
        <Button type="submit" loading={loading}>{id ? 'Save changes' : 'Add resource'}</Button>
        <ButtonLink variant="secondary" to="/learning">Cancel</ButtonLink>
      </div>
    </form>
  );
}
