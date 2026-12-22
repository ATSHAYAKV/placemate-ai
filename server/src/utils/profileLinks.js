// Turns a username or a profile link into the username. Returns null if it is neither.
// The username later becomes part of a web address, so only safe characters are allowed.

const GITHUB_USERNAME = /^[a-z\d][a-z\d_-]{0,38}$/i;
const LEETCODE_USERNAME = /^[a-z\d_][\w.-]{0,39}$/i;
const LEETCODE_PAGES = ['u', 'problems', 'problemset', 'contest', 'discuss', 'explore', 'studyplan', 'accounts'];

// 'https://github.com/name/' becomes ['name']. Null if the link belongs to another website.
function readPath(value, website) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (url.host.replace(/^www\./, '') !== website || url.username || url.password) return null;
    return url.pathname.split('/').filter(Boolean);
  } catch {
    return null;
  }
}

export function readGithubUsername(value) {
  if (GITHUB_USERNAME.test(value)) return value;
  const path = readPath(value, 'github.com');
  return path?.length === 1 && GITHUB_USERNAME.test(path[0]) ? path[0] : null;
}

// Profile links are leetcode.com/u/name, or leetcode.com/name in older links.
export function readLeetcodeUsername(value) {
  if (!value.includes('/')) return LEETCODE_USERNAME.test(value) && !/^(www\.)?leetcode\.com$/i.test(value) ? value : null;
  const path = readPath(value, 'leetcode.com');
  if (!path) return null;
  if (path.length === 2 && path[0] === 'u') path.shift();
  else if (LEETCODE_PAGES.includes(path[0])) return null;
  return path.length === 1 && LEETCODE_USERNAME.test(path[0]) ? path[0] : null;
}

export const getGithubUrl = (username) => `https://github.com/${username}`;
export const getLeetcodeUrl = (username) => `https://leetcode.com/u/${username}/`;
