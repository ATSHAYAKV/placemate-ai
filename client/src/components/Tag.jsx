import { daysUntil, describeDayInline, formatDay } from '../utils/dates.js';

const tones = {
  neutral: 'bg-canvas text-muted',
  brand: 'bg-brand-50 text-brand-700',
  amber: 'bg-streak-50 text-streak-700',
  danger: 'bg-danger-50 text-danger-700',
};

export default function Tag({ tone = 'neutral', children }) {
  return (
    <span className={`inline-flex max-w-full items-center rounded-lg px-2 py-1 text-xs font-medium break-words ${tones[tone]}`}>
      {children}
    </span>
  );
}

const statusTones = {
  Applied: 'neutral',
  Assessment: 'amber',
  Interview: 'amber',
  Selected: 'brand',
  Rejected: 'danger',
  Withdrawn: 'neutral',
  'Not Started': 'neutral',
  'In Progress': 'amber',
  Learning: 'amber',
  Completed: 'brand',
  Revised: 'brand',
};

export const StatusTag = ({ status }) => <Tag tone={statusTones[status]}>{status}</Tag>;

export function DeadlineTag({ deadline }) {
  if (!deadline) return <Tag>No deadline</Tag>;
  const days = daysUntil(deadline);
  if (days < 0) return <Tag tone="danger">Closed {formatDay(deadline)}</Tag>;
  return <Tag tone={days <= 3 ? 'amber' : 'neutral'}>Deadline: {describeDayInline(deadline)}</Tag>;
}
