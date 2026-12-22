import { useFetch } from '../../hooks/useFetch.js';
import { fetchDay } from '../../services/habitService.js';
import { formatDayAs, formatMinutes, getToday } from '../../utils/dates.js';
import { ButtonLink } from '../Button.jsx';
import Card from '../Card.jsx';
import { LoadError, Loading } from '../LoadState.jsx';
import Tag from '../Tag.jsx';

// What was recorded on the day chosen in the calendar.
export default function DayDetails({ date }) {
  const { data, error, loading, reload } = useFetch(() => fetchDay(date), date);

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading label="Loading the day" />;

  const { habits, summary } = data;
  const pending = date === getToday() ? 'Pending' : 'Missed';
  return (
    <Card title={formatDayAs(summary.date, { weekday: 'long', day: 'numeric', month: 'long' })}>
      <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
        <p className="text-sm text-muted">
          {summary.total === 0
            ? 'There was nothing to track on this day.'
            : `${summary.completed} of ${summary.total} completed (${summary.completionRate}%), ${formatMinutes(summary.minutes)}`}
        </p>
        {habits.length > 0 && (
          <ul className="mt-3 divide-y divide-line">
            {habits.map(({ id, name, record }) => (
              <li key={id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium break-words">{name}</p>
                  {record?.note && <p className="text-sm break-words text-muted">{record.note}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 text-sm text-muted">
                  <Tag tone={record?.completed ? 'brand' : 'neutral'}>{record?.completed ? 'Completed' : pending}</Tag>
                  {record?.minutes > 0 && formatMinutes(record.minutes)}
                </div>
              </li>
            ))}
          </ul>
        )}
        <ButtonLink variant="secondary" to={`/habits?date=${summary.date}`} className="mt-4">Edit this day</ButtonLink>
      </div>
    </Card>
  );
}
