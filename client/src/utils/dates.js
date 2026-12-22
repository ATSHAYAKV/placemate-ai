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

// For moments in time, such as the last sync: '22 Dec 2026, 10:30 am'.
export function formatDateTime(date) {
  return new Date(date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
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
  if (days === -1) return 'Yesterday';
  if (days > 1 && days <= 14) return `In ${days} days`;
  return formatDay(day);
}

// The same, for use after other words: "Deadline: in 3 days".
export const describeDayInline = (day) => describeDay(day).replace(/^[A-Z]/, (letter) => letter.toLowerCase());

export function addDays(day, amount) {
  return new Date(Date.parse(day) + amount * 86_400_000).toISOString().slice(0, 10);
}

// Months are 'YYYY-MM' text.
export function addMonths(month, amount) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + amount, 1)).toISOString().slice(0, 7);
}

export const isValidDay = (day) => /^\d{4}-\d{2}-\d{2}$/.test(day ?? '') && !Number.isNaN(Date.parse(day));

// For example formatDayAs('2026-12-22', { weekday: 'short' }) is 'Tue'.
export const formatDayAs = (day, options) => new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', options);

// 150 becomes '2 h 30 min'.
export function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
