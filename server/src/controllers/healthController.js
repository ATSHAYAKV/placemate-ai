import { getDatabaseStatus } from '../config/database.js';

// Always 200 while the server can answer. The database is reported separately.
export function getHealth(req, res) {
  const database = getDatabaseStatus();
  res.json({
    status: database === 'connected' ? 'ok' : 'degraded',
    server: { status: 'running', uptimeSeconds: Math.floor(process.uptime()) },
    database: { status: database },
    timestamp: new Date().toISOString(),
  });
}
