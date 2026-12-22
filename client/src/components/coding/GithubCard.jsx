import { GitBranch, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { refreshGithub, removeGithub, saveGithub } from '../../services/codingService.js';
import { formatDateTime, formatDay, getToday } from '../../utils/dates.js';
import Button from '../Button.jsx';
import Card from '../Card.jsx';
import { Stat } from '../DashboardParts.jsx';
import DeleteButton from '../DeleteButton.jsx';
import EmptyState from '../EmptyState.jsx';
import FormDialog from '../FormDialog.jsx';
import MarkDoneButton from '../MarkDoneButton.jsx';
import TextField from '../TextField.jsx';
import { ActivityList, ProfileLink, WebLink } from './CodingParts.jsx';

const SHORT_LIST = 5;

export default function GithubCard({ github, onChange, onError }) {
  if (!github) {
    return (
      <Card title="GitHub">
        <EmptyState icon={GitBranch} title="No GitHub profile yet">Add your username to see your public repositories and activity.</EmptyState>
        <div className="mt-5"><GithubDialog onChange={onChange} onError={onError} /></div>
      </Card>
    );
  }

  const { username, profileUrl, publicRepos, repos, activity, syncedAt } = github;
  return (
    <Card title="GitHub" action={<ProfileLink href={profileUrl} website="GitHub" username={username} />}>
      {syncedAt ? (
        <dl><Stat label="Public repositories" value={publicRepos} /></dl>
      ) : (
        <p className="text-sm text-muted">Nothing fetched yet. Choose Refresh to try again.</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <MarkDoneButton icon={RefreshCw} label="Refresh GitHub data" save={refreshGithub}
          onChange={() => onChange('GitHub data refreshed.')} onError={onError}>
          Refresh
        </MarkDoneButton>
        <GithubDialog github={github} onChange={onChange} onError={onError} />
        <DeleteButton iconLabel="Remove GitHub profile" title="Remove your GitHub profile?"
          description="Your username and the data fetched from GitHub are removed from PlaceMate. Your GitHub account does not change."
          onDelete={async () => { await removeGithub(); onChange('GitHub profile removed.'); }} />
      </div>

      {syncedAt && (
        <>
          <p className="mt-3 text-sm text-muted">Last synced {formatDateTime(syncedAt)}</p>
          <section className="mt-6 border-t border-line pt-5">
            <h3 className="text-sm font-semibold">Recent activity</h3>
            {activity.length > 0
              ? <ActivityList activity={activity} />
              : <p className="mt-2 text-sm text-muted">No public activity in the last 30 days.</p>}
          </section>
          <section className="mt-5 border-t border-line pt-5">
            <h3 className="text-sm font-semibold">Repositories</h3>
            <RepoList key={username} repos={repos} publicRepos={publicRepos} />
          </section>
        </>
      )}
    </Card>
  );
}

function RepoList({ repos, publicRepos }) {
  const [showAll, setShowAll] = useState(false);
  if (repos.length === 0) return <p className="mt-2 text-sm text-muted">No public repositories yet.</p>;

  return (
    <>
      <ul className="divide-y divide-line">
        {(showAll ? repos : repos.slice(0, SHORT_LIST)).map(({ name, url, description, language, pushedAt }) => (
          <li key={url} className="py-3">
            <WebLink href={url}>{name}</WebLink>
            {description && <p className="mt-0.5 text-sm break-words">{description}</p>}
            <p className="mt-0.5 text-sm text-muted">
              {language ? `${language}, last push` : 'Last push'} {formatDay(getToday(new Date(pushedAt)))}
            </p>
          </li>
        ))}
      </ul>
      {repos.length > SHORT_LIST && (
        <Button variant="secondary" onClick={() => setShowAll(!showAll)} className="mt-2">
          {showAll ? 'Show fewer' : `Show all ${repos.length}`}
        </Button>
      )}
      {showAll && publicRepos > repos.length && (
        <p className="mt-3 text-sm text-muted">These are the {repos.length} most recently updated. The rest are on GitHub.</p>
      )}
    </>
  );
}

function GithubDialog({ github, onChange, onError }) {
  return (
    <FormDialog
      title="GitHub profile"
      description="Only public information is read. No login is needed."
      initialValues={{ profile: github?.profileUrl ?? '' }}
      submit={async ({ profile }) => {
        const { warning } = await saveGithub(profile);
        onChange('GitHub profile saved.');
        if (warning) onError(`Your profile is saved, but its data was not updated. ${warning}`);
      }}
      trigger={(open) => (
        <Button variant={github ? 'secondary' : 'primary'} onClick={open} aria-label={github && 'Edit GitHub profile'}>
          {github ? 'Edit' : 'Add GitHub profile'}
        </Button>
      )}
    >
      {({ field }) => (
        <TextField label="Username or profile link" required autoCapitalize="none" spellCheck={false}
          hint="For example https://github.com/your-name" {...field('profile')} />
      )}
    </FormDialog>
  );
}
