// Helpers for list pages: search text, filters and page numbers from the URL.

const MAX_PAGE_SIZE = 100;

const asText = (value) => (typeof value === 'string' ? value.trim() : '');

// Escape special characters, so searching for "C++" looks for exactly that.
const escapePattern = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Returns the value only if it is one of the options, so unknown filters are ignored.
export const readChoice = (value, options) => (options.includes(value) ? value : undefined);

export function readPaging(query, defaultSize = 20) {
  const page = Math.max(1, Math.floor(Number(asText(query.page))) || 1);
  const size = Math.max(1, Math.floor(Number(asText(query.limit))) || defaultSize);
  return { page: Math.min(page, 100_000), limit: Math.min(size, MAX_PAGE_SIZE) };
}

// Builds a "contains this text" condition across several fields.
export function buildSearch(value, fieldNames) {
  const text = asText(value).slice(0, 100);
  if (!text) return {};
  const pattern = new RegExp(escapePattern(text), 'i');
  return { $or: fieldNames.map((name) => ({ [name]: pattern })) };
}

// Builds an "is exactly this text" condition that treats "React" and "react" as the same.
export function buildExactMatch(value, fieldName) {
  const text = asText(value).slice(0, 200);
  return text ? { [fieldName]: new RegExp(`^${escapePattern(text)}$`, 'i') } : {};
}

// The different values a user has typed in a field, for filter menus and suggestions.
export async function listUsedValues(Model, userId, fieldName) {
  const values = await Model.distinct(fieldName, { user: userId });
  const unique = new Map(values.filter(Boolean).map((value) => [value.toLowerCase(), value]));
  return [...unique.values()].sort((a, b) => a.localeCompare(b));
}

// Loads one page of results. If that page no longer exists (its last item was
// just deleted or completed), the last page that does exist is returned.
export async function findPage(Model, filter, sort, query) {
  const { page: wantedPage, limit } = readPaging(query);
  const total = await Model.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(wantedPage, pages);
  const items = await Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean();
  return { items, total, page, pages };
}
