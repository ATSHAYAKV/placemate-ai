import { CodeXml, GitBranch } from 'lucide-react';
import { formatDateTime } from '../../utils/dates.js';
import Card from '../Card.jsx';
import { CardLink, Stat } from '../DashboardParts.jsx';
import EmptyState from '../EmptyState.jsx';
import { ActivityList, ProfileLink, SolvedCounts } from './CodingParts.jsx';

// The Coding Progress card on the dashboard.
export default function CodingSummary({ coding: { github, leetcode } }) {
  return (
    <Card title="Coding progress" action={<CardLink to="/coding">{github || leetcode ? 'See details' : 'Add profiles'}</CardLink>}>
      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        {github ? <GithubSummary github={github} /> : (
          <EmptyState icon={GitBranch} title="No GitHub profile yet">Optional. Shows your public repositories and activity.</EmptyState>
        )}
        {leetcode ? <LeetcodeSummary leetcode={leetcode} /> : (
          <EmptyState icon={CodeXml} title="No LeetCode progress yet">Optional. Shows how many problems you have solved.</EmptyState>
        )}
      </div>
    </Card>
  );
}

function Heading({ website, profile }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="text-sm font-semibold">{website}</h3>
      <ProfileLink href={profile.profileUrl} website={website} username={profile.username} />
    </div>
  );
}

function GithubSummary({ github }) {
  const { publicRepos, activity, syncedAt } = github;
  return (
    <section className="min-w-0">
      <Heading website="GitHub" profile={github} />
      {syncedAt ? (
        <>
          <dl><Stat label="Public repositories" value={publicRepos} /></dl>
          <div className="mt-2">
            {activity.length > 0
              ? <ActivityList activity={activity} />
              : <p className="text-sm text-muted">No public activity in the last 30 days.</p>}
          </div>
          <p className="mt-2 text-sm text-muted">Last synced {formatDateTime(syncedAt)}</p>
        </>
      ) : <p className="text-sm text-muted">Nothing fetched yet.</p>}
    </section>
  );
}

function LeetcodeSummary({ leetcode }) {
  return (
    <section className="min-w-0">
      <Heading website="LeetCode" profile={leetcode} />
      <SolvedCounts leetcode={leetcode} />
      <p className="mt-4 text-sm text-muted">Last updated {formatDateTime(leetcode.updatedAt)}</p>
    </section>
  );
}
