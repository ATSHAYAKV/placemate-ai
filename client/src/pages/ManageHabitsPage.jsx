import { Archive, ArchiveRestore, ListChecks, Pencil } from 'lucide-react';
import { useState } from 'react';
import { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FilterButton from '../components/FilterButton.jsx';
import HabitsHeader from '../components/habits/HabitsHeader.jsx';
import IconLink from '../components/IconLink.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import MarkDoneButton from '../components/MarkDoneButton.jsx';
import Notice from '../components/Notice.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useNotice } from '../hooks/useNotice.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { deleteHabit, listHabits, updateHabitStatus } from '../services/habitService.js';
import { formatDay, formatMinutes } from '../utils/dates.js';

export default function ManageHabitsPage() {
  usePageTitle('Manage habits');
  const [status, setStatus] = useState('Active');
  const { notice, showSuccess, showError } = useNotice();
  const { data: habits, error, loading, reload } = useFetch(listHabits);
  const shown = habits?.filter((habit) => habit.status === status);

  function handleChange(text) {
    showSuccess(text);
    reload();
  }

  return (
    <>
      <HabitsHeader />
      <div role="group" aria-label="Status" className="mb-5 flex gap-2">
        {['Active', 'Archived'].map((name) => (
          <FilterButton key={name} label={name} active={status === name} onClick={() => setStatus(name)}
            count={habits?.filter((habit) => habit.status === name).length} />
        ))}
      </div>

      <Notice notice={notice} />
      {error && <LoadError error={error} onRetry={reload} />}
      {loading && !habits && <Loading label="Loading habits" />}

      {shown?.length === 0 && (
        <Card>
          {status === 'Active' ? (
            <>
              <EmptyState icon={ListChecks} title="No active habits">Add something you want to do every day.</EmptyState>
              <ButtonLink to="/habits/new" className="mt-5">Add a habit</ButtonLink>
            </>
          ) : (
            <EmptyState icon={Archive} title="Nothing archived">Archive a habit to pause it without losing its history.</EmptyState>
          )}
        </Card>
      )}

      {shown?.length > 0 && (
        <ul aria-busy={loading} className="divide-y divide-line rounded-2xl border border-line bg-surface shadow-card">
          {shown.map((habit) => <ManageRow key={habit.id} habit={habit} onChange={handleChange} onError={showError} />)}
        </ul>
      )}
    </>
  );
}

function ManageRow({ habit, onChange, onError }) {
  const { id, name, category, description, dailyTarget, startedOn, status } = habit;
  const isActive = status === 'Active';

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-6">
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold break-words">{name}</h2>
        <p className="mt-0.5 text-sm break-words text-muted">{category}</p>
        {description && <p className="mt-1.5 text-sm break-words">{description}</p>}
        <p className="mt-1.5 text-sm text-muted">{formatMinutes(dailyTarget)} a day, created {formatDay(startedOn)}</p>
      </div>
      <div className="flex items-center gap-1">
        <MarkDoneButton icon={isActive ? Archive : ArchiveRestore} label={`${isActive ? 'Archive' : 'Activate'} ${name}`}
          save={() => updateHabitStatus(id, isActive ? 'Archived' : 'Active')}
          onChange={() => onChange(`"${name}" ${isActive ? 'archived' : 'is active again'}.`)} onError={onError}>
          {isActive ? 'Archive' : 'Activate'}
        </MarkDoneButton>
        <IconLink to={`/habits/${id}/edit`} icon={Pencil} label={`Edit ${name}`} title="Edit" />
        <DeleteButton iconLabel={`Delete ${name}`} title="Delete this habit?"
          description="This cannot be undone. What you already recorded stays in your history and streaks. To take a break instead, archive it."
          onDelete={async () => { await deleteHabit(id); onChange('Habit deleted.'); }} />
      </div>
    </li>
  );
}
