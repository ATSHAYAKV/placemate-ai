import { LayoutDashboard, LogOut, Settings } from 'lucide-react';
import { NavLink } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { modules } from '../utils/modules.js';
import Logo from './Logo.jsx';

const links = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ...modules,
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-full flex-col border-r border-line bg-surface">
      <div className="px-5 py-5"><Logo /></div>

      <nav aria-label="Main" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1">
        {links.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-canvas hover:text-ink'
              }`
            }
          >
            <Icon className="size-[18px] shrink-0" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-3 border-t border-line p-4">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
        <button type="button" onClick={logout} aria-label="Log out" title="Log out"
          className="grid size-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-canvas hover:text-ink">
          <LogOut className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
