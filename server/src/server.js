import mongoose from 'mongoose';
import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

const server = app.listen(env.port, (error) => {
  if (error) {
    const reason = error.code === 'EADDRINUSE' ? `port ${env.port} is already in use` : error.message;
    console.error(`[server] Could not start: ${reason}.`);
    process.exit(1);
  }
  console.log(`[server] Running on http://localhost:${env.port} (${env.nodeEnv})`);
});

// Connect after the server starts, so /health works even without a database.
connectDatabase();

function shutDown() {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
}
process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
