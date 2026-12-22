import {
  CalendarDays, ClipboardList, CodeXml, Flame, GitBranch, Hourglass, ListChecks, Target,
} from 'lucide-react';
import { Link } from 'react-router';
import Card from '../components/Card.jsx';
import { CardLink, ItemList, Stat } from '../components/DashboardParts.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LearningSummary from '../components/LearningSummary.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Tag, { StatusTag } from '../components/Tag.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { fetchDashboard } from '../services/dashboardService.js';
import { describeDay, formatDate, formatLongDate, getGreeting } from '../utils/dates.js';

export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { user } = useAuth();
  const { data, error, reload } = useFetch(fetchDashboard);
  const firstName = user.name.split(' ')[0];

  return (
    <>
      <PageHeader title={`${getGreeting()}, ${firstName}`} description={formatLongDate(new Date())} />
      <div className="space-y-5">
        {error && <LoadError error={error} onRetry={reload} />}
        {!data && !error && <Loading label="Loading your dashboard" />}
        {data && <PlacementSummary summary={data} />}
        {data && <LearningSummary learning={data.learning} revision={data.revision} />}
        <PersonalProgress gamification={user.gamification} />
      </div>
    </>
  );
}

// Real numbers from the opportunities and applications of this user.
function PlacementSummary({ summary }) {
  const { totals, upcomingDeadlines, upcomingInterviews, recentActivity } = summary;

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-5">
        <Total to="/opportunities" label="Saved opportunities" value={totals.opportunities} note={`${totals.bookmarked} bookmarked`} />
        <Total to="/applications" label="Applications" value={totals.applications} note="All statuses" />
        <Total to="/applications" label="In progress" value={totals.applicationsInProgress} note="Applied, assessment or interview" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Upcoming deadlines" action={<CardLink to="/opportunities?sort=deadline&open=true">See all</CardLink>}>
          {upcomingDeadlines.length === 0 ? (
            <EmptyState icon={Hourglass} title="No upcoming deadlines">Add a deadline to an opportunity to see it here.</EmptyState>
          ) : (
            <ItemList items={upcomingDeadlines.map((item) => ({
              key: item.id, to: `/opportunities/${item.id}`, title: item.title, subtitle: item.company,
              note: describeDay(item.deadline), tag: item.applied && <Tag tone="brand">Applied</Tag>,
            }))} />
          )}
        </Card>

        <Card title="Upcoming interviews">
          {upcomingInterviews.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No upcoming interviews">Interview dates you add to an application appear here.</EmptyState>
          ) : (
            <ItemList items={upcomingInterviews.map((item) => ({
              key: item.id, to: `/applications/${item.id}`, title: item.role, subtitle: item.company,
              note: describeDay(item.interviewDate),
            }))} />
          )}
        </Card>

        <Card title="Recent activity" action={<CardLink to="/applications">Applications</CardLink>}>
          {recentActivity.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No application activity">New applications and status changes appear here.</EmptyState>
          ) : (
            <ItemList items={recentActivity.map((item) => ({
              key: `${item.applicationId}-${item.changedAt}`, to: `/applications/${item.applicationId}`, title: item.role,
              subtitle: item.company, note: formatDate(item.changedAt), tag: <StatusTag status={item.status} />,
            }))} />
          )}
        </Card>
      </div>
    </>
  );
}

// XP, level and streak come from the account. The other sections stay
// empty until their module is built and has real data.
function PersonalProgress({ gamification }) {
  const { xp, level, currentStreak } = gamification;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card title="Habits and goals" className="lg:col-span-2">
        <div className="space-y-5">
          <EmptyState icon={ListChecks} title="No habits yet">Your daily habits will be listed here, ready to tick off.</EmptyState>
          <EmptyState icon={Target} title="No weekly goals set">You will choose your own targets for the week.</EmptyState>
        </div>
      </Card>

      <Card title="Your progress" action={<CardLink to="/progress">My Progress</CardLink>}>
        <div className="flex items-center gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-streak-50 text-streak-700">
            <Flame className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-2xl leading-tight font-bold tabular-nums">{currentStreak} {currentStreak === 1 ? 'day' : 'days'}</p>
            <p className="text-sm text-muted">Current streak</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
          <Stat label="Level" value={level} />
          <Stat label="Total XP" value={xp} />
        </dl>
      </Card>

      <Card title="Coding" className="lg:col-span-3">
        <div className="grid gap-5 md:grid-cols-2">
          <EmptyState icon={GitBranch} title="GitHub not connected">Optional. Everything else works without it.</EmptyState>
          <EmptyState icon={CodeXml} title="No LeetCode progress">Your solved problem counts.</EmptyState>
        </div>
      </Card>
    </div>
  );
}

function Total({ to, label, value, note }) {
  return (
    <Link to={to} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 shadow-card transition-colors hover:border-brand-600 sm:block sm:p-6">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-sm text-muted sm:hidden">{note}</span>
      </span>
      <span className="block text-3xl font-bold tabular-nums sm:mt-1">{value}</span>
      <span className="mt-1 hidden text-sm text-muted sm:block">{note}</span>
    </Link>
  );
}
