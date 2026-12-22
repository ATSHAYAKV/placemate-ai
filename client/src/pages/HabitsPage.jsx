import { ListChecks } from 'lucide-react';
import Button, { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import { Stat } from '../components/DashboardParts.jsx';
import EmptyState from '../components/EmptyState.jsx';
import GoalCard from '../components/habits/GoalCard.jsx';
import HabitRow from '../components/habits/HabitRow.jsx';
import HabitsHeader from '../components/habits/HabitsHeader.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import Notice from '../components/Notice.jsx';
import PeriodNav from '../components/PeriodNav.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useListParams } from '../hooks/useListParams.js';
import { useNotice } from '../hooks/useNotice.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { fetchDay, fetchHabitStats } from '../services/habitService.js';
import { addDays, formatDayAs, getToday, isValidDay } from '../utils/dates.js';

const listStyle = 'divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card';

export default function HabitsPage() {
  usePageTitle('Habit Tracker');
  const { values, setParam } = useListParams();
  const { notice, showSuccess, showError } = useNotice();
  const today = getToday();
  const date = isValidDay(values.date) && values.date < today ? values.date : today;

  const { data, error, loading, reload } = useFetch(async () => {
    const [day, stats] = await Promise.all([fetchDay(date), fetchHabitStats()]);
    return { day, stats };
  }, date);

  const goTo = (newDate) => setParam('date', newDate >= today ? '' : newDate);
  const rowProps = {
    date,
    onError: showError,
    onChange: (text) => { showSuccess(text); reload(); },
  };

  return (
    <>
      <HabitsHeader />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          {date === today ? 'Today' : formatDayAs(date, { weekday: 'long', day: 'numeric', month: 'long' })}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {date !== today && <Button variant="secondary" onClick={() => goTo(today)}>Today</Button>}
          <PeriodNav unit="day" onPrevious={() => goTo(addDays(date, -1))} onNext={() => goTo(addDays(date, 1))} canGoNext={date < today}>
            <input type="date" aria-label="Date" value={date} max={today}
              onChange={({ target }) => isValidDay(target.value) && goTo(target.value)}
              className="h-11 min-w-0 rounded-xl border border-line bg-surface px-3 text-base sm:text-sm" />
          </PeriodNav>
        </div>
      </div>

      <Notice notice={notice} />
      {error && <LoadError error={error} onRetry={reload} />}
      {loading && !data && <Loading label="Loading habits" />}
      {data && (
        <div aria-busy={loading} className={`space-y-5 ${loading ? 'opacity-60' : ''}`}>
          <div className="grid gap-5 lg:grid-cols-2">
            <GoalCard summary={data.day.summary} onChange={rowProps.onChange} />
            <StreakCard stats={data.stats} />
          </div>
          <DayHabits day={data.day} rowProps={rowProps} />
        </div>
      )}
    </>
  );
}

function StreakCard({ stats: { streaks, consistency } }) {
  const inDays = (count) => `${count} ${count === 1 ? 'day' : 'days'}`;
  return (
    <Card title="Consistency">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
        <Stat label="Current streak" value={inDays(streaks.current)} />
        <Stat label="Longest streak" value={inDays(streaks.longest)} />
        <Stat label="Total active days" value={streaks.activeDays} />
        <Stat label="This week" value={`${consistency.activeDays} of ${inDays(consistency.trackedDays)}`} />
      </dl>
    </Card>
  );
}

function DayHabits({ day: { habits, addedLater, summary }, rowProps }) {
  if (habits.length === 0 && addedLater.length === 0) {
    return (
      <Card>
        <EmptyState icon={ListChecks} title="No habits to track">
          Pick one small thing to do every day, such as solving a DSA problem for 30 minutes.
        </EmptyState>
        <ButtonLink to="/habits/new" className="mt-5">Add a habit</ButtonLink>
      </Card>
    );
  }

  return (
    <>
      {habits.length > 0 && (
        <section>
          <h2 className="mb-3 font-semibold">
            Habits <span className="font-normal text-muted">{summary.completed} of {summary.total} completed</span>
          </h2>
          <ul className={listStyle}>{habits.map((habit) => <HabitRow key={habit.id} habit={habit} {...rowProps} />)}</ul>
        </section>
      )}
      {addedLater.length > 0 && (
        <section>
          <h2 className="font-semibold">Added after this day</h2>
          <p className="mt-0.5 mb-3 text-sm text-muted">These do not count as missed. Fill them in only if you did them.</p>
          <ul className={listStyle}>{addedLater.map((habit) => <HabitRow key={habit.id} habit={habit} {...rowProps} />)}</ul>
        </section>
      )}
    </>
  );
}
