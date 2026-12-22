import { ApiError } from './ApiError.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ID_PATTERN = /^[0-9a-f]{24}$/i;

export const isValidId = (value) => typeof value === 'string' && ID_PATTERN.test(value);

// Calendar dates (deadlines, interview dates) are stored as 'YYYY-MM-DD' text. They have no
// time zone, so a deadline never moves to another day, and they sort correctly as text.
export function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// The browser sends its own date, because the server may be in another time zone.
export function readToday(value) {
  return isValidDate(value) ? value : new Date().toISOString().slice(0, 10);
}

function isWebUrl(value) {
  try {
    // Only http(s): this blocks links such as "javascript:..." from being saved.
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

// Reads a request body field by field and collects every problem, so a form can
// show them all at once. Only the fields that are read can reach the database.
//
//   const form = new FormReader(req.body);
//   const values = { title: form.text('title', { label: 'Job title', required: true }) };
//   form.throwIfInvalid();
export class FormReader {
  constructor(body) {
    this.body = body && typeof body === 'object' ? body : {};
    this.fields = {};
  }

  fail(name, message, fallback) {
    this.fields[name] = message;
    return fallback;
  }

  text(name, { label, required = false, max = 200 }) {
    const value = this.body[name] ?? '';
    if (typeof value !== 'string') return this.fail(name, `${label} must be text.`, '');

    const text = value.trim();
    if (required && !text) return this.fail(name, `${label} is required.`, '');
    if (text.length > max) return this.fail(name, `${label} must be ${max} characters or fewer.`, '');
    return text;
  }

  url(name, { label, required = false }) {
    const value = this.text(name, { label, required, max: 2000 });
    if (value && !isWebUrl(value)) {
      return this.fail(name, 'Enter a full link that starts with http:// or https://.', '');
    }
    return value;
  }

  date(name, { label, required = false }) {
    const value = this.body[name] || null;
    if (!value) return required ? this.fail(name, `${label} is required.`, null) : null;
    if (!isValidDate(value)) return this.fail(name, 'Enter a valid date.', null);
    return value;
  }

  choice(name, { label, options, fallback }) {
    const value = this.body[name] || fallback;
    if (!options.includes(value)) return this.fail(name, `Choose a valid ${label.toLowerCase()}.`, null);
    return value;
  }

  year(name, { label }) {
    const value = this.body[name];
    if (value === undefined || value === null || value === '') return null;
    const year = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
    if (!Number.isInteger(year) || year < 1950 || year > 2100) {
      return this.fail(name, `${label} must be a year such as 2027.`, null);
    }
    return year;
  }

  // A whole number. Empty becomes null, unless it is required.
  wholeNumber(name, { label, min, max, required = false }) {
    const value = this.body[name];
    if (value === undefined || value === null || value === '') {
      return required ? this.fail(name, `${label} is required.`, null) : null;
    }
    const number = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
    if (!Number.isInteger(number) || number < min || number > max) {
      return this.fail(name, `${label} must be a whole number from ${min} to ${max}.`, null);
    }
    return number;
  }

  // A list of short texts, such as skills. Blanks and repeats are removed.
  list(name, { label, maxItems = 30, maxLength = 60 }) {
    const value = this.body[name] ?? [];
    if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
      return this.fail(name, `${label} must be a list of text.`, []);
    }
    const unique = new Map();
    for (const item of value.map((text) => text.trim()).filter(Boolean)) {
      if (!unique.has(item.toLowerCase())) unique.set(item.toLowerCase(), item);
    }
    const items = [...unique.values()];
    if (items.length > maxItems) return this.fail(name, `Add at most ${maxItems} items.`, []);
    if (items.some((item) => item.length > maxLength)) {
      return this.fail(name, `Each item must be ${maxLength} characters or fewer.`, []);
    }
    return items;
  }

  throwIfInvalid() {
    if (Object.keys(this.fields).length > 0) {
      throw new ApiError(400, 'Please check the highlighted fields.', this.fields);
    }
  }
}
