import { ListChecks } from 'lucide-react';
import { describeDay, formatMinutes } from '../../utils/dates.js';
import { ButtonLink } from '../Button.jsx';
import Card from '../Card.jsx';
import { CardLink, ItemList, Stat } from '../DashboardParts.jsx';
import EmptyState from '../EmptyState.jsx';
import ProgressBar from '../ProgressBar.jsx';
import Tag from '../Tag.jsx';

// The Habit Tracker card on the dashboard.
export default function HabitSummary({ habits }) {
  const { activeHabits, today, weekMinutes, recentActivity } = habits;

  if (activeHabits === 0 && recentActivity.length === 0) {
    return (
      <Card title="Today" className="lg:col-span-2">
        <EmptyState icon={ListChecks} title="No habits yet">Choose something small to do every day and tick it off here.</EmptyState>
        <ButtonLink to="/habits/new" variant="secondary" className="mt-5">Add a habit</ButtonLink>
      </Card>
    );
  }

  return (
    <Card title="Today" action={<CardLink to="/habits">Habit Tracker</CardLink>} className="lg:col-span-2">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Study time" value={formatMinutes(today.minutes)} />
        <Stat label="Habits done" value={today.completed} />
        <Stat label="Habits left" value={today.remaining} />
        <Stat label="Study time this week" value={formatMinutes(weekMinutes)} />
      </dl>

      <div className="mt-5">
        {today.goal ? (
          <>
            <ProgressBar value={today.goalRate} label="Daily goal" />
            <p className="mt-2 text-sm text-muted">
              {today.goalRate}% of your {formatMinutes(today.goal)} goal{today.goalMet ? ' reached' : `, ${formatMinutes(today.goalRemaining)} remaining`}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted">No daily goal set. You can add one in the Habit Tracker.</p>
        )}
      </div>

      {recentActivity.length > 0 && (
        <div className="mt-5 border-t border-line pt-5">
          <h3 className="mb-4 text-sm font-semibold">Recent habit activity</h3>
          <ItemList items={recentActivity.slice(0, 3).map(({ id, name, date, minutes, completed }) => ({
            key: id, to: `/habits?date=${date}`, title: name, subtitle: formatMinutes(minutes), note: describeDay(date),
            tag: completed && <Tag tone="brand">Completed</Tag>,
          }))} />
        </div>
      )}
    </Card>
  );
}
