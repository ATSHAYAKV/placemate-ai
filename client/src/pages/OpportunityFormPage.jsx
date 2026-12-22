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
import { createOpportunity, fetchOpportunity, updateOpportunity } from '../services/opportunityService.js';
import { JOB_TYPES, WORK_MODES, joinList, splitList } from '../utils/options.js';

const emptyOpportunity = {
  company: '', title: '', description: '', jobType: 'Full-time', location: '', workMode: 'On-site', salary: '',
  eligibility: '', requiredSkills: [], deadline: '', applicationUrl: '', sourceUrl: '',
};

// Used for both adding (/opportunities/new) and editing (/opportunities/:id/edit).
export default function OpportunityFormPage() {
  const { id } = useParams();
  const heading = id ? 'Edit opportunity' : 'Add opportunity';
  const backTo = id ? `/opportunities/${id}` : '/opportunities';
  usePageTitle(heading);
  const { data, error, reload } = useFetch(async () => (id ? fetchOpportunity(id) : emptyOpportunity), id);

  return (
    <>
      <BackLink to={backTo}>Back</BackLink>
      <PageHeader title={heading} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && <OpportunityForm id={id} opportunity={data} backTo={backTo} />}
    </>
  );
}

function OpportunityForm({ id, opportunity, backTo }) {
  const navigate = useNavigate();
  const initialValues = {};
  for (const name of Object.keys(emptyOpportunity)) initialValues[name] = opportunity[name] ?? '';
  initialValues.requiredSkills = joinList(opportunity.requiredSkills);

  const { field, message, loading, handleSubmit } = useForm({
    initialValues,
    submit: async (values) => {
      const data = { ...values, requiredSkills: splitList(values.requiredSkills) };
      const saved = id ? await updateOpportunity(id, data) : await createOpportunity(data);
      navigate(`/opportunities/${saved.id}`, { replace: true });
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-5">
      {message && <ErrorAlert>{message}</ErrorAlert>}
      <Card title="The job">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Job title" required {...field('title')} />
          <TextField label="Company" required {...field('company')} />
          <SelectField label="Job type" options={JOB_TYPES} {...field('jobType')} />
          <SelectField label="Work mode" options={WORK_MODES} {...field('workMode')} />
          <TextField label="Location" {...field('location')} />
          <TextField label="Salary or package" hint="For example: 8 LPA or ₹25,000 a month" {...field('salary')} />
          <TextAreaField label="Description" rows={6} className="sm:col-span-2" {...field('description')} />
        </div>
      </Card>
      <Card title="Applying">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Application deadline" type="date" {...field('deadline')} />
          <TextField label="Required skills" hint="Separate with commas" {...field('requiredSkills')} />
          <TextAreaField label="Eligibility" rows={3} className="sm:col-span-2" {...field('eligibility')} />
          <TextField label="Application link" type="url" placeholder="https://" hint="Where you apply" {...field('applicationUrl')} />
          <TextField label="Source link" type="url" placeholder="https://" hint="Where you found it" {...field('sourceUrl')} />
        </div>
      </Card>
      <div className="flex gap-2.5">
        <Button type="submit" loading={loading}>{id ? 'Save changes' : 'Add opportunity'}</Button>
        <ButtonLink variant="secondary" to={backTo}>Cancel</ButtonLink>
      </div>
    </form>
  );
}
