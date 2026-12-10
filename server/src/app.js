import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireTrustedRequest } from './middleware/security.js';
import { authRouter } from './routes/authRoutes.js';
import { donorRouter } from './routes/donorRoutes.js';
import { appointmentRouter } from './routes/appointmentRoutes.js';
import { inventoryRouter } from './routes/inventoryRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';

export const app = express();
app.disable('x-powered-by');
if (env.nodeEnv === 'production') app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      baseUri: ["'self'"],
      connectSrc: ["'self'"],
      defaultSrc: ["'self'"],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      imgSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com']
    }
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 250, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many sign-in attempts. Please try again later.' } }));
app.use('/api/appointments', rateLimit({ windowMs: 15 * 60 * 1000, max: 80, standardHeaders: true, legacyHeaders: false }));
app.use('/api', requireTrustedRequest);

app.get('/api/health', (_req, res) => res.json({
  success: true,
  data: {
    status: 'ok',
    version: process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7) || 'local'
  }
}));
app.use('/api/auth', authRouter);
app.use('/api/donors', donorRouter);
app.use('/api/appointments', appointmentRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/admin', adminRouter);
app.use('/api', notFound);

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDirectory = path.resolve(serverDirectory, '../../client/dist');
app.use(express.static(clientBuildDirectory));
app.get('*', (_req, res) => res.sendFile(path.join(clientBuildDirectory, 'index.html')));
app.use(errorHandler);
