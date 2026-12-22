export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatLongDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Deadlines and interview dates are plain 'YYYY-MM-DD' text without a time zone.
export function getToday(date = new Date()) {
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDay(day) {
  return new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// 0 is today, 1 is tomorrow, -1 was yesterday.
export function daysUntil(day) {
  return Math.round((Date.parse(day) - Date.parse(getToday())) / 86_400_000);
}

export function describeDay(day) {
  const days = daysUntil(day);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1 && days <= 14) return `In ${days} days`;
  return formatDay(day);
}

// The same, for use after other words: "Deadline: in 3 days".
export const describeDayInline = (day) => describeDay(day).replace(/^[A-Z]/, (letter) => letter.toLowerCase());
