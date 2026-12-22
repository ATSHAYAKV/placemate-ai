// Calendar maths on 'YYYY-MM-DD' text. Everything is calculated in UTC, where every
// day has exactly 24 hours, so time zones and clock changes cannot shift a date.

const DAY_MS = 86_400_000;

export function addDays(date, amount) {
  return new Date(Date.parse(date) + amount * DAY_MS).toISOString().slice(0, 10);
}

// Every date from `first` to `last`, both included.
export function listDays(first, last) {
  const days = [];
  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);
  return days;
}

// Weeks run from Monday to Sunday.
export function getWeek(date) {
  const daysSinceMonday = (new Date(date).getUTCDay() + 6) % 7;
  const start = addDays(date, -daysSinceMonday);
  return { start, end: addDays(start, 6) };
}

// `month` is 'YYYY-MM'.
export function getMonth(month) {
  const [year, number] = month.split('-').map(Number);
  // Day 0 of the next month is the last day of this one.
  const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return { start: `${month}-01`, end: `${month}-${lastDay}` };
}

// The latest date it can be anywhere on Earth right now (UTC+14).
export function getLatestPossibleDate() {
  return new Date(Date.now() + 14 * 3_600_000).toISOString().slice(0, 10);
}

// `dates` are the days with at least one completed habit.
export function calculateStreaks(dates, today) {
  const activeDays = new Set(dates.filter((date) => date <= today));

  let longest = 0;
  let run = 0;
  for (const day of [...activeDays].sort()) {
    run = activeDays.has(addDays(day, -1)) ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  // Today is not over yet, so an unfinished today does not break the streak.
  let current = 0;
  let day = activeDays.has(today) ? today : addDays(today, -1);
  while (activeDays.has(day)) {
    current += 1;
    day = addDays(day, -1);
  }

  return { current, longest, activeDays: activeDays.size };
}
