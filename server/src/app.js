import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRoutes } from './routes/index.js';

export const app = express();

// Hosting platforms put one proxy in front of the app. Trusting it lets the
// rate limiter see each visitor's real IP address.
if (env.isProduction) app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.clientUrl }));
app.use(express.json({ limit: '100kb' }));

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);
