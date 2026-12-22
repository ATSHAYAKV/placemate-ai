import { Link } from 'react-router';
import { formatDayAs, formatMinutes } from '../../utils/dates.js';

const STEPS = [10, 15, 30, 60, 120, 180, 240, 360, 480, 720, 1440];

// Study time per day, with the daily goal as a dashed line. The table below
// the chart shows the same numbers, so nothing depends on hovering.
export default function WeekChart({ days }) {
  const highest = Math.max(...days.map((day) => Math.max(day.minutes, day.goal ?? 0)), 30);
  const step = STEPS.find((size) => highest / size <= 4) ?? Math.ceil(highest / 4);
  const top = Math.ceil(highest / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, index) => index * step);
  const heightOf = (minutes) => `${(minutes / top) * 100}%`;
  const goal = days.findLast((day) => day.goal !== null)?.goal;

  return (
    <figure>
      <figcaption className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium">Study time per day</span>
        {goal && (
          <span className="flex items-center gap-2 text-muted">
            <span className="w-6 border-t-[1.5px] border-dashed border-muted" aria-hidden="true" />
            Daily goal, {formatMinutes(goal)}
          </span>
        )}
      </figcaption>

      <div className="relative ml-12 h-44">
        {ticks.map((minutes) => (
          <div key={minutes} aria-hidden="true" className="absolute inset-x-0 border-t border-line" style={{ bottom: heightOf(minutes) }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs whitespace-nowrap text-muted tabular-nums">{shortTime(minutes)}</span>
          </div>
        ))}
        <ul className="absolute inset-0 flex">
          {days.map((day, index) => <DayColumn key={day.date} day={day} index={index} heightOf={heightOf} />)}
        </ul>
      </div>
      <div aria-hidden="true" className="mt-2 ml-12 flex text-center text-xs text-muted">
        {days.map(({ date }) => <span key={date} className="flex-1">{formatDayAs(date, { weekday: 'short' })}</span>)}
      </div>
    </figure>
  );
}

const shortTime = (minutes) => (minutes >= 60 && minutes % 30 === 0 ? `${minutes / 60} h` : `${minutes} m`);

function DayColumn({ day, index, heightOf }) {
  const { date, minutes, goal, isFuture } = day;
  const weekday = formatDayAs(date, { weekday: 'long' });
  // Near the edges the tooltip lines up with the column, so it stays on the screen.
  const position = index < 2 ? 'left-0' : index > 4 ? 'right-0' : 'left-1/2 -translate-x-1/2';

  return (
    <li className="relative flex-1">
      {goal !== null && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 border-t-[1.5px] border-dashed border-muted" style={{ bottom: heightOf(goal) }} />
      )}
      {!isFuture && (
        <Link to={`/habits?date=${date}`} aria-label={`${weekday}: ${formatMinutes(minutes)}${goal ? ` of ${formatMinutes(goal)}` : ''}. Open this day.`}
          className="group absolute inset-0 flex items-end justify-center rounded-t hover:bg-canvas/70">
          <span className="block w-6 max-w-[60%] rounded-t bg-brand-600 group-hover:bg-brand-700" style={{ height: heightOf(minutes) }} />
          <span aria-hidden="true" className={`pointer-events-none invisible absolute bottom-full z-20 mb-1 rounded-lg bg-ink px-2.5 py-1.5 text-left text-xs whitespace-nowrap text-white group-hover:visible group-focus-visible:visible ${position}`}>
            <span className="block text-sm font-semibold">{formatMinutes(minutes)}</span>
            {weekday}{goal ? `, goal ${formatMinutes(goal)}` : ''}
          </span>
        </Link>
      )}
    </li>
  );
}
