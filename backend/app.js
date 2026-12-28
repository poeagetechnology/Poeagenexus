import cookieParser from 'cookie-parser';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { apiLimiter, headers, requireKnownOrigin } from './middleware/security.js';
import { adminRoutes } from './routes/adminRoutes.js';
import { publicRoutes } from './routes/publicRoutes.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(headers);
  app.use('/api', apiLimiter, requireKnownOrigin, express.json({ limit: '200kb' }), cookieParser());
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
