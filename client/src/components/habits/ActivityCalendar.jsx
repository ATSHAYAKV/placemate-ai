import { useFetch } from '../../hooks/useFetch.js';
import { fetchMonth } from '../../services/habitService.js';
import { addMonths, formatDayAs, formatMinutes, getToday } from '../../utils/dates.js';
import Card from '../Card.jsx';
import { LoadError, Loading } from '../LoadState.jsx';
import PeriodNav from '../PeriodNav.jsx';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// The more of the day's habits were completed, the darker the day.
function getCellStyle({ isFuture, total, completionRate, minutes }) {
  if (isFuture || total === 0) return 'border-transparent text-muted';
  if (completionRate === 0 && minutes === 0) return 'border-line bg-surface';
  if (completionRate < 50) return 'border-transparent bg-brand-50';
  if (completionRate < 100) return 'border-transparent bg-brand-100';
  return 'border-transparent bg-brand-700 text-white';
}

function describe(day) {
  const date = formatDayAs(day.date, { weekday: 'long', day: 'numeric', month: 'long' });
  if (day.total === 0) return `${date}: nothing to track`;
  return `${date}: ${day.completed} of ${day.total} habits completed, ${formatMinutes(day.minutes)}`;
}

export default function ActivityCalendar({ month, onMonthChange, selected, onSelect }) {
  const { data, error, loading, reload } = useFetch(() => fetchMonth(month), month);
  const today = getToday();

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading label="Loading the calendar" />;

  // Empty cells before the 1st, so that it lands under its weekday.
  const blanks = (new Date(`${data.days[0].date}T00:00:00`).getDay() + 6) % 7;

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{formatDayAs(`${data.month}-01`, { month: 'long', year: 'numeric' })}</h2>
        <PeriodNav unit="month" onPrevious={() => onMonthChange(addMonths(month, -1))} onNext={() => onMonthChange(addMonths(month, 1))} canGoNext={month < today.slice(0, 7)} />
      </div>

      <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
        <div aria-hidden="true" className="mb-1.5 grid grid-cols-7 gap-1 text-center text-xs text-muted sm:gap-1.5">
          {weekdays.map((name) => <span key={name}>{name}</span>)}
        </div>
        <ul className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {data.days.map((day, index) => (
            <li key={day.date} style={index === 0 ? { gridColumnStart: blanks + 1 } : undefined}>
              <button type="button" disabled={day.isFuture} onClick={() => onSelect(day.date)}
                aria-pressed={day.date === selected} aria-label={describe(day)}
                className={`flex h-16 w-full flex-col items-center justify-center rounded-lg border text-[0.6875rem] leading-tight tabular-nums ${getCellStyle(day)} ${
                  day.date === selected ? 'ring-2 ring-brand-600 ring-offset-1' : ''
                } ${day.isFuture ? 'opacity-50' : 'hover:border-brand-600'}`}>
                <span className={`text-sm ${day.date === today ? 'font-bold underline underline-offset-2' : 'font-medium'}`}>{Number(day.date.slice(8))}</span>
                {!day.isFuture && day.total > 0 && <span>{Math.round(day.completionRate)}%</span>}
                {day.minutes > 0 && <span>{shortTime(day.minutes)}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
          <Key style="border border-line bg-surface">No activity</Key>
          <Key style="bg-brand-50 border border-brand-100">Some progress</Key>
          <Key style="bg-brand-100">50% or more</Key>
          <Key style="bg-brand-700">All completed</Key>
        </div>
      </div>
    </Card>
  );
}

// Fits in a small cell: '45m', '2h' or '2h30'.
function shortTime(minutes) {
  if (minutes < 60) return `${minutes}m`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? String(rest).padStart(2, '0') : ''}`;
}

function Key({ style, children }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-3.5 rounded ${style}`} aria-hidden="true" />
      {children}
    </span>
  );
}
