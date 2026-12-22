import { Target } from 'lucide-react';
import { saveStudyGoal } from '../../services/habitService.js';
import { formatMinutes, getToday } from '../../utils/dates.js';
import Button from '../Button.jsx';
import Card from '../Card.jsx';
import EmptyState from '../EmptyState.jsx';
import FormDialog from '../FormDialog.jsx';
import ProgressBar from '../ProgressBar.jsx';
import TextField from '../TextField.jsx';

// Study time compared with the daily goal. The goal can only be changed from today on.
export default function GoalCard({ summary, onChange }) {
  const { date, goal, minutes, goalRate, goalRemaining, goalMet } = summary;
  const isToday = date === getToday();

  return (
    <Card title="Study time" action={isToday && <GoalDialog goal={goal} onChange={onChange} />}>
      <p className="text-3xl font-bold tabular-nums">
        {formatMinutes(minutes)}
        {goal && <span className="text-base font-medium text-muted"> of {formatMinutes(goal)}</span>}
      </p>
      {goal ? (
        <>
          <div className="mt-4"><ProgressBar value={goalRate} label="Daily goal" /></div>
          <div className="mt-2.5 flex justify-between gap-3 text-sm text-muted">
            <span className="tabular-nums">{goalRate}%</span>
            <span>{goalMet ? 'Goal reached' : `${formatMinutes(goalRemaining)} ${isToday ? 'remaining' : 'short of the goal'}`}</span>
          </div>
        </>
      ) : (
        <div className="mt-4">
          <EmptyState icon={Target} title={isToday ? 'No daily goal yet' : 'No goal on this day'}>
            {isToday ? 'Set how long you want to study each day.' : 'A goal counts from the day you set it.'}
          </EmptyState>
        </div>
      )}
    </Card>
  );
}

function GoalDialog({ goal, onChange }) {
  return (
    <FormDialog
      title="Daily study goal"
      description="Applies from today. Earlier days keep the goal they had."
      submitLabel="Save goal"
      initialValues={{ minutes: goal ?? '' }}
      submit={async ({ minutes }) => {
        await saveStudyGoal(minutes);
        onChange(minutes === '' ? 'Daily goal removed.' : 'Daily goal saved.');
      }}
      trigger={(open) => (
        <Button variant="secondary" onClick={open} className="-my-2">{goal ? 'Change goal' : 'Set goal'}</Button>
      )}
    >
      {({ field, values }) => (
        <TextField label="Minutes per day" inputMode="numeric" {...field('minutes')}
          hint={/^\d+$/.test(values.minutes) ? `That is ${formatMinutes(Number(values.minutes))}.` : 'For example 120. Leave empty for no goal.'} />
      )}
    </FormDialog>
  );
}
