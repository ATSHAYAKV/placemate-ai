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
import { createHabit, fetchHabit, updateHabit } from '../services/habitService.js';
import { HABIT_CATEGORIES } from '../utils/options.js';

const emptyHabit = { name: '', category: HABIT_CATEGORIES[0], dailyTarget: 30, description: '' };
const CUSTOM = 'Create my own';

// Used for both adding (/habits/new) and editing (/habits/:id/edit).
export default function HabitFormPage() {
  const { id } = useParams();
  const heading = id ? 'Edit habit' : 'Add habit';
  const backTo = id ? '/habits/manage' : '/habits';
  usePageTitle(heading);
  const { data, error, reload } = useFetch(async () => (id ? fetchHabit(id) : emptyHabit), id);

  return (
    <>
      <BackLink to={backTo}>Habit Tracker</BackLink>
      <PageHeader title={heading} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && <HabitForm id={id} habit={data} backTo={backTo} />}
    </>
  );
}

function HabitForm({ id, habit, backTo }) {
  const navigate = useNavigate();
  const isSuggested = HABIT_CATEGORIES.includes(habit.category);
  const { values, field, message, loading, handleSubmit } = useForm({
    initialValues: {
      name: habit.name,
      choice: isSuggested ? habit.category : CUSTOM,
      category: isSuggested ? '' : habit.category,
      dailyTarget: habit.dailyTarget,
      description: habit.description,
    },
    submit: async ({ choice, ...data }) => {
      const complete = { ...data, category: choice === CUSTOM ? data.category : choice };
      if (id) await updateHabit(id, complete);
      else await createHabit(complete);
      navigate(backTo, { replace: true, state: { notice: id ? 'Changes saved.' : 'Habit added.' } });
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-5">
      {message && <ErrorAlert>{message}</ErrorAlert>}
      <Card>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" required placeholder="Solve DSA problems" className="sm:col-span-2" {...field('name')} />
          <SelectField label="Category" options={[...HABIT_CATEGORIES, CUSTOM]} {...field('choice')} />
          {values.choice === CUSTOM && <TextField label="Your category" required {...field('category')} />}
          <TextField label="Daily target (minutes)" required inputMode="numeric" {...field('dailyTarget')} />
          <TextAreaField label="Short description" rows={3} className="sm:col-span-2" {...field('description')} />
        </div>
      </Card>
      {id && <p className="text-sm text-muted">Changes apply from today. Days you already recorded keep the old name and target.</p>}
      <div className="flex gap-2.5">
        <Button type="submit" loading={loading}>{id ? 'Save changes' : 'Add habit'}</Button>
        <ButtonLink variant="secondary" to={backTo}>Cancel</ButtonLink>
      </div>
    </form>
  );
}
