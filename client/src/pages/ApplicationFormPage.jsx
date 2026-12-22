import { useNavigate, useParams, useSearchParams } from 'react-router';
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
import { createApplication, fetchApplication, updateApplication } from '../services/applicationService.js';
import { listOpportunityOptions } from '../services/opportunityService.js';
import { getToday } from '../utils/dates.js';
import { STATUSES } from '../utils/options.js';

// Used for both adding (/applications/new) and editing (/applications/:id/edit).
export default function ApplicationFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const startFrom = params.get('opportunity'); // set by "Track application"
  const heading = id ? 'Edit application' : 'Add application';
  const backTo = id ? `/applications/${id}` : startFrom ? `/opportunities/${startFrom}` : '/applications';
  usePageTitle(heading);

  const { data, error, reload } = useFetch(async () => {
    const [options, application] = await Promise.all([listOpportunityOptions(), id ? fetchApplication(id) : null]);
    return { options, application };
  }, id);

  return (
    <>
      <BackLink to={backTo}>Back</BackLink>
      <PageHeader title={heading} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && <ApplicationForm id={id} {...data} startFrom={startFrom} backTo={backTo} />}
    </>
  );
}

function getInitialValues(application, opportunity) {
  return {
    opportunityId: application?.opportunity?.id || opportunity?.id || '',
    company: application?.company || opportunity?.company || '',
    role: application?.role || opportunity?.title || '',
    appliedOn: application?.appliedOn || getToday(),
    status: application?.status || 'Applied',
    interviewDate: application?.interviewDate || '',
    notes: application?.notes || '',
  };
}

function ApplicationForm({ id, application, options, startFrom, backTo }) {
  const navigate = useNavigate();
  const { field, setValue, message, loading, handleSubmit } = useForm({
    initialValues: getInitialValues(application, options.find((option) => option.id === startFrom)),
    submit: async (values) => {
      const saved = id ? await updateApplication(id, values) : await createApplication(values);
      navigate(`/applications/${saved.id}`, { replace: true });
    },
  });

  function chooseOpportunity(event) {
    const chosen = options.find((option) => option.id === event.target.value);
    setValue('opportunityId', event.target.value);
    if (chosen) {
      setValue('company', chosen.company);
      setValue('role', chosen.title);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-5">
      {message && <ErrorAlert>{message}</ErrorAlert>}
      <Card>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField label="Related opportunity" className="sm:col-span-2"
            hint="Choosing one fills in the company and role." {...field('opportunityId')} onChange={chooseOpportunity}>
            <option value="">None</option>
            {options.map((option) => {
              const trackedElsewhere = option.applicationId && option.applicationId !== id;
              return (
                <option key={option.id} value={option.id} disabled={Boolean(trackedElsewhere)}>
                  {option.title}, {option.company}{trackedElsewhere ? ' (already tracked)' : ''}
                </option>
              );
            })}
          </SelectField>
          <TextField label="Company" required {...field('company')} />
          <TextField label="Role" required {...field('role')} />
          <TextField label="Application date" type="date" required {...field('appliedOn')} />
          <SelectField label="Status" options={STATUSES} {...field('status')} />
          <TextField label="Interview date" type="date" {...field('interviewDate')} />
          <TextAreaField label="Notes" rows={5} className="sm:col-span-2" {...field('notes')} />
        </div>
      </Card>
      <div className="flex gap-2.5">
        <Button type="submit" loading={loading}>{id ? 'Save changes' : 'Add application'}</Button>
        <ButtonLink variant="secondary" to={backTo}>Cancel</ButtonLink>
      </div>
    </form>
  );
}
