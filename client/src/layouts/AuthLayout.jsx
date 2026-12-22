import { BriefcaseBusiness, ListChecks, CalendarClock } from 'lucide-react';
import { Outlet } from 'react-router';
import Logo from '../components/Logo.jsx';

const points = [
  { icon: BriefcaseBusiness, text: 'Keep every opportunity and application in one place' },
  { icon: ListChecks, text: 'Build steady habits, one day at a time' },
  { icon: CalendarClock, text: 'Know what to revise next' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[5fr_6fr]">
      <aside className="hidden flex-col justify-center bg-brand-700 p-14 text-white lg:flex">
        <p className="max-w-md text-4xl leading-tight font-bold tracking-tight text-balance">
          Placement preparation, without the scattered tabs.
        </p>
        <ul className="mt-10 space-y-5">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3.5 text-brand-100">
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex flex-col justify-center px-5 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-sm">
          <Logo />
          <Outlet />
        </div>
      </main>
    </div>
  );
}
