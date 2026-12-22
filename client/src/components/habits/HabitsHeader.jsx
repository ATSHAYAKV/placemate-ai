import { Plus } from 'lucide-react';
import { NavLink } from 'react-router';
import { ButtonLink } from '../Button.jsx';
import PageHeader from '../PageHeader.jsx';

const tabs = [
  { to: '/habits', label: 'Daily' },
  { to: '/habits/progress', label: 'Progress' },
  { to: '/habits/manage', label: 'Manage' },
];

// The title and tabs shared by the three Habit Tracker pages.
export default function HabitsHeader() {
  return (
    <>
      <PageHeader title="Habit Tracker" description="Small steps, every day.">
        <ButtonLink to="/habits/new"><Plus className="size-4" aria-hidden="true" />Add habit</ButtonLink>
      </PageHeader>
      <nav aria-label="Habit Tracker" className="mb-6 flex gap-6 border-b border-line">
        {tabs.map(({ to, label }) => (
          <NavLink key={to} to={to} end className={({ isActive }) =>
            `-mb-px flex min-h-11 items-center border-b-2 text-sm font-semibold ${
              isActive ? 'border-brand-700 text-brand-700' : 'border-transparent text-muted hover:text-ink'
            }`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
