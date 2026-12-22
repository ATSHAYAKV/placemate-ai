import { CodingProfile } from '../models/CodingProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { getGithubUrl, getLeetcodeUrl, readGithubUsername, readLeetcodeUsername } from '../utils/profileLinks.js';
import { FormReader } from '../utils/validation.js';
import { fetchGithubProfile } from './githubClient.js';

const MAX_SOLVED = 10_000;

function toPublicGithub(github) {
  if (!github) return null;
  const { username, publicRepos, repos, activity, syncedAt } = github;
  return { username, profileUrl: getGithubUrl(username), publicRepos, repos, activity, syncedAt };
}

function toPublicLeetcode(leetcode) {
  if (!leetcode) return null;
  const { username, easy, medium, hard, updatedAt } = leetcode;
  return { username, profileUrl: getLeetcodeUrl(username), easy, medium, hard, total: easy + medium + hard, updatedAt };
}

export async function getCodingProgress(userId) {
  const profile = await CodingProfile.findOne({ user: userId }).lean();
  return { github: toPublicGithub(profile?.github), leetcode: toPublicLeetcode(profile?.leetcode) };
}

// Only what the dashboard card shows.
export async function getCodingSummary(userId) {
  const { github, leetcode } = await getCodingProgress(userId);
  if (!github) return { github, leetcode };
  const { repos, activity, ...rest } = github;
  return { github: { ...rest, activity: activity.slice(0, 3) }, leetcode };
}

const save = (userId, values) =>
  CodingProfile.findOneAndUpdate({ user: userId }, { $set: values }, { upsert: true, returnDocument: 'after' }).lean();

function readProfile(form, website, readUsername) {
  const value = form.text('profile', { label: 'Username or profile link', required: true });
  const username = value && readUsername(value);
  if (value && !username) form.fail('profile', `Enter a ${website} username or the link to a ${website} profile.`);
  return username;
}

// --- GitHub ---

// Saves the profile and fetches its data. If GitHub is unavailable the profile is
// still saved, and `warning` says why there is no new data.
export async function saveGithub(userId, body) {
  const form = new FormReader(body);
  const username = readProfile(form, 'GitHub', readGithubUsername);
  form.throwIfInvalid();

  try {
    const { github } = await save(userId, { github: { ...(await fetchGithubProfile(username)), syncedAt: new Date() } });
    return { github: toPublicGithub(github), warning: null };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 404) {
      form.fail('profile', error.message);
      form.throwIfInvalid();
    }

    // Keep the earlier data, unless it belongs to a different GitHub account.
    let { github } = await getCodingProgress(userId);
    if (github?.username.toLowerCase() !== username.toLowerCase()) {
      github = toPublicGithub((await save(userId, { github: { username } })).github);
    }
    return { github, warning: error.message };
  }
}

// If this fails, nothing is written, so the earlier data stays.
export async function refreshGithub(userId) {
  const { github } = await getCodingProgress(userId);
  if (!github) throw new ApiError(404, 'Add your GitHub profile first.');

  const data = await fetchGithubProfile(github.username);
  // The username is part of the filter in case the profile was changed or removed meanwhile.
  const updated = await CodingProfile.findOneAndUpdate(
    { user: userId, 'github.username': github.username },
    { $set: { github: { ...data, syncedAt: new Date() } } },
    { returnDocument: 'after' }
  ).lean();
  if (!updated) throw new ApiError(409, 'Your GitHub profile was changed during the refresh. Please try again.');
  return toPublicGithub(updated.github);
}

export async function removeGithub(userId) {
  await CodingProfile.updateOne({ user: userId }, { $set: { github: null } });
}

// --- LeetCode ---

export async function saveLeetcode(userId, body) {
  const form = new FormReader(body);
  const username = readProfile(form, 'LeetCode', readLeetcodeUsername);
  const readCount = (name, label) => form.wholeNumber(name, { label, min: 0, max: MAX_SOLVED, required: true });
  const counts = { easy: readCount('easy', 'Easy'), medium: readCount('medium', 'Medium'), hard: readCount('hard', 'Hard') };
  form.throwIfInvalid();

  const { leetcode } = await save(userId, { leetcode: { username, ...counts, updatedAt: new Date() } });
  return toPublicLeetcode(leetcode);
}

export async function removeLeetcode(userId) {
  await CodingProfile.updateOne({ user: userId }, { $set: { leetcode: null } });
}
