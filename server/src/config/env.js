import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// One .env file lives in the project root and is used by the backend.
// Variables already set in the shell (or by a hosting provider) take priority.
const envFile = fileURLToPath(new URL('../../../.env', import.meta.url));
dotenv.config({ path: envFile, quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (isProduction && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }
  if (secret) return secret;

  console.warn(
    '[config] WARNING: JWT_SECRET is not set. Using a temporary one, so everyone is logged out when the server restarts.'
  );
  return crypto.randomBytes(32).toString('hex');
}

function isRegistrationAllowed() {
  // An explicit setting wins. Otherwise: open in development, closed in production.
  const setting = process.env.ALLOW_REGISTRATION;
  if (setting) return setting.toLowerCase() === 'true';
  return !isProduction;
}

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: getJwtSecret(),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  // Only the automated tests change this, to use a stand-in for GitHub.
  githubApiUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
  allowRegistration: isRegistrationAllowed(),
};
