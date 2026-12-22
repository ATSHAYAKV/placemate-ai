import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { getGithubUrl } from '../utils/profileLinks.js';

// Reads public data from GitHub's official REST API, without a login or token.
// That allows 60 requests an hour for each IP address. One sync uses three.

const TIMEOUT = 8_000;
const MAX_REPOS = 100; // the most that GitHub returns in one request
const MAX_ACTIVITY = 10;

async function request(path) {
  let response;
  try {
    response = await fetch(env.githubApiUrl + path, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'personal-coding-dashboard', // GitHub refuses requests without one
      },
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (response.ok) return await response.json();
  } catch {
    throw new ApiError(502, 'GitHub could not be reached. Please try again later.');
  }

  if (response.status === 404) throw new ApiError(404, 'GitHub has no public profile with this username.');
  if (response.status === 403 || response.status === 429) throw new ApiError(429, describeLimit(response.headers));
  throw new ApiError(502, 'GitHub is not available right now. Please try again later.');
}

function describeLimit(headers) {
  const reset = Number(headers.get('x-ratelimit-reset')) * 1000;
  const isUsedUp = headers.get('x-ratelimit-remaining') === '0' && reset > Date.now();
  const minutes = Math.ceil((reset - Date.now()) / 60_000);
  const when = isUsedUp ? `in about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}` : 'later';
  return `GitHub's hourly request limit is used up. Please try again ${when}.`;
}

export async function fetchGithubProfile(username) {
  const path = `/users/${encodeURIComponent(username)}`;
  const [user, repos, events] = await Promise.all([
    request(path),
    request(`${path}/repos?sort=pushed&per_page=${MAX_REPOS}`),
    request(`${path}/events/public?per_page=100`),
  ]);
  if (!user?.login || !Array.isArray(repos) || !Array.isArray(events)) {
    throw new ApiError(502, 'GitHub sent an unexpected answer. Please try again later.');
  }

  return {
    username: user.login,
    publicRepos: user.public_repos,
    repos: repos.map((repo) => ({
      name: repo.name,
      url: getGithubUrl(repo.full_name),
      description: repo.description ?? '',
      language: repo.language ?? '',
      pushedAt: repo.pushed_at,
    })),
    activity: events
      .map((event) => ({
        text: describeEvent(event), repo: event.repo?.name, url: getGithubUrl(event.repo?.name), at: event.created_at,
      }))
      .filter((item) => item.text && item.repo)
      .slice(0, MAX_ACTIVITY),
  };
}

// GitHub does not include commit messages here. Event types that are not listed are left out.
function describeEvent({ type, payload = {} }) {
  switch (type) {
    case 'PushEvent': return `Pushed to ${payload.ref?.replace('refs/heads/', '') ?? 'a branch'}`;
    case 'CreateEvent': return payload.ref_type === 'repository' ? 'Created the repository' : `Created ${payload.ref_type} ${payload.ref}`;
    case 'PullRequestEvent': return `Pull request ${payload.action}`;
    case 'PullRequestReviewEvent': return 'Reviewed a pull request';
    case 'IssuesEvent': return `Issue ${payload.action}`;
    case 'IssueCommentEvent': return 'Commented on an issue or pull request';
    case 'ForkEvent': return 'Forked the repository';
    case 'ReleaseEvent': return 'Published a release';
    case 'WatchEvent': return 'Starred the repository';
    default: return null;
  }
}
