import ActivityCalendar from '../components/habits/ActivityCalendar.jsx';
import DayDetails from '../components/habits/DayDetails.jsx';
import HabitsHeader from '../components/habits/HabitsHeader.jsx';
import WeekOverview from '../components/habits/WeekOverview.jsx';
import { useListParams } from '../hooks/useListParams.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getToday, isValidDay } from '../utils/dates.js';

export default function HabitProgressPage() {
  usePageTitle('Habit progress');
  const { values, setParam } = useListParams();
  const today = getToday();
  const readDay = (day) => (isValidDay(day) && day < today ? day : today);

  const selected = readDay(values.date);
  const month = readDay(`${values.month}-01`).slice(0, 7);

  return (
    <>
      <HabitsHeader />
      <div className="space-y-5">
        <WeekOverview date={readDay(values.week)} onDateChange={(day) => setParam('week', day)} />
        <div className="grid items-start gap-5 lg:grid-cols-[3fr_2fr]">
          <ActivityCalendar month={month} onMonthChange={(value) => setParam('month', value)}
            selected={selected} onSelect={(day) => setParam('date', day)} />
          <DayDetails date={selected} />
        </div>
      </div>
    </>
  );
}
