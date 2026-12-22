import mongoose from 'mongoose';
import { env } from './env.js';

const RETRY_DELAY_MS = 10_000;

// Fail straight away when disconnected instead of leaving requests hanging.
mongoose.set('bufferCommands', false);
// Indexes are created in connectDatabase(), once a connection exists.
mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);

mongoose.connection.on('disconnected', () => console.warn('[database] Disconnected from MongoDB.'));
mongoose.connection.on('reconnected', () => console.log('[database] Reconnected to MongoDB.'));
mongoose.connection.on('error', (error) => console.error('[database] Error:', error.message));

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn(
      '[database] WARNING: MONGODB_URI is not set. The server is running, but sign up and login will not work. ' +
        'Add MONGODB_URI to the .env file in the project root and restart.'
    );
    return;
  }

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
    await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes()));
    console.log(`[database] Connected to MongoDB (database: ${mongoose.connection.name}).`);
  } catch (error) {
    console.error(`[database] Could not connect to MongoDB: ${error.message}`);
    console.error(`[database] Trying again in ${RETRY_DELAY_MS / 1000} seconds.`);
    await mongoose.disconnect().catch(() => {});
    setTimeout(connectDatabase, RETRY_DELAY_MS).unref();
  }
}

export function getDatabaseStatus() {
  if (!env.mongoUri) return 'not_configured';
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  return states[mongoose.connection.readyState] || 'disconnected';
}
