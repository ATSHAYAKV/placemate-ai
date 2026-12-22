import { ExternalLink } from 'lucide-react';
import { describeDay, getToday } from '../../utils/dates.js';
import { Stat } from '../DashboardParts.jsx';

// Pieces shared by the Coding Progress page and the dashboard.

export function WebLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium break-words hover:text-brand-700 hover:underline">
      {children}
    </a>
  );
}

export function ProfileLink({ href, website, username }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${username} on ${website}`}
      className="inline-flex max-w-full items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
      <span className="min-w-0 break-words">{username}</span>
      <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
    </a>
  );
}

export function ActivityList({ activity }) {
  return (
    <ul className="divide-y divide-line">
      {activity.map(({ text, repo, url, at }, index) => (
        <li key={index} className="flex items-start justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="font-medium break-words">{text}</p>
            <p className="text-sm text-muted"><WebLink href={url}>{repo}</WebLink></p>
          </div>
          <span className="shrink-0 text-sm text-muted">{describeDay(getToday(new Date(at)))}</span>
        </li>
      ))}
    </ul>
  );
}

export function SolvedCounts({ leetcode }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
      <Stat label="Total solved" value={leetcode.total} />
      <Stat label="Easy" value={leetcode.easy} />
      <Stat label="Medium" value={leetcode.medium} />
      <Stat label="Hard" value={leetcode.hard} />
    </dl>
  );
}
