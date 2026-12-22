import { useFetch } from '../../hooks/useFetch.js';
import { fetchWeek } from '../../services/habitService.js';
import { addDays, formatDayAs, formatMinutes, getToday } from '../../utils/dates.js';
import Card from '../Card.jsx';
import { Stat } from '../DashboardParts.jsx';
import { LoadError, Loading } from '../LoadState.jsx';
import PeriodNav from '../PeriodNav.jsx';
import WeekChart from './WeekChart.jsx';

const shortDay = (day) => formatDayAs(day, { day: 'numeric', month: 'short' });

// `date` is any day in the week to show.
export default function WeekOverview({ date, onDateChange }) {
  const { data: week, error, loading, reload } = useFetch(() => fetchWeek(date), date);
  const today = getToday();

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!week) return <Loading label="Loading the week" />;

  const { start, end, days, totals, consistency } = week;
  return (
    <Card>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">{end >= today ? 'This week' : 'Week overview'}</h2>
          <p className="text-sm text-muted">{shortDay(start)} to {shortDay(end)} {end.slice(0, 4)}</p>
        </div>
        <PeriodNav unit="week" onPrevious={() => onDateChange(addDays(start, -7))} onNext={() => onDateChange(addDays(start, 7))} canGoNext={end < today} />
      </div>

      <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
        <dl className="mb-8 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-5">
          <Stat label="Study time" value={formatMinutes(totals.minutes)} />
          <Stat label="Completed habits" value={totals.completed} />
          <Stat label="Missed habits" value={totals.missed} />
          <Stat label="Daily goal reached" value={totals.goalDays > 0 ? `${totals.goalDaysMet} of ${totals.goalDays}` : 'No goal'} />
          <Stat label="Consistency" value={`${consistency.rate}%`} />
        </dl>

        <WeekChart days={days} />

        <table className="mt-8 w-full text-sm whitespace-nowrap">
          <caption className="sr-only">Each day of the week</caption>
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-2 pr-1 font-medium">Day</th>
              <th scope="col" className="px-1 py-2 text-right font-medium">Time</th>
              <th scope="col" className="px-1 py-2 text-right font-medium">Done</th>
              <th scope="col" className="px-1 py-2 text-right font-medium">Missed</th>
              <th scope="col" className="py-2 pl-1 text-right font-medium">Goal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line tabular-nums">
            {days.map((day) => (
              <tr key={day.date} className={day.isFuture ? 'text-muted' : ''}>
                <th scope="row" className="py-2.5 pr-1 text-left font-medium">{formatDayAs(day.date, { weekday: 'short', day: 'numeric' })}</th>
                <td className="px-1 text-right">{day.isFuture ? '–' : formatMinutes(day.minutes)}</td>
                <td className="px-1 text-right">{day.total > 0 ? `${day.completed} of ${day.total}` : '–'}</td>
                <td className="px-1 text-right">{day.total > 0 && day.date < today ? day.missed : '–'}</td>
                <td className="pl-1 text-right">{day.goal === null ? '–' : day.goalMet ? 'Reached' : `${day.goalRate}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-muted">Consistency is the share of days so far with at least one completed habit.</p>
      </div>
    </Card>
  );
}
