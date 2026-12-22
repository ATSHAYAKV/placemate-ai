import { ApiError } from './ApiError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after 72 bytes, so longer passwords are rejected.
const MAX_PASSWORD_BYTES = 72;

// Anything that is not a string becomes ''. This also blocks query objects
// such as { "email": { "$ne": null } } from reaching MongoDB.
const asString = (value) => (typeof value === 'string' ? value : '');

function throwIfInvalid(fields) {
  if (Object.keys(fields).length > 0) {
    throw new ApiError(400, 'Please check the highlighted fields.', fields);
  }
}

export function validateRegistration(body) {
  const name = asString(body?.name).trim();
  const email = asString(body?.email).trim().toLowerCase();
  const password = asString(body?.password);
  const fields = {};

  if (!name) fields.name = 'Enter your name.';
  else if (name.length > 80) fields.name = 'Name must be 80 characters or fewer.';

  if (!EMAIL_PATTERN.test(email) || email.length > 254) fields.email = 'Enter a valid email address.';

  if (password.length < MIN_PASSWORD_LENGTH) {
    fields.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    fields.password = 'Password is too long. Use 72 characters or fewer.';
  }

  throwIfInvalid(fields);
  return { name, email, password };
}

export function validateLogin(body) {
  const email = asString(body?.email).trim().toLowerCase();
  const password = asString(body?.password);
  const fields = {};

  if (!email) fields.email = 'Enter your email address.';
  if (!password) fields.password = 'Enter your password.';

  throwIfInvalid(fields);
  return { email, password };
}
