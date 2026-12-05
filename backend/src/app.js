import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { AUTH_COOKIE_NAME } from './middlewares/authMiddleware.js';

const allowedOrigins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(morgan('dev'));

const mutationMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
app.use((req, res, next) => {
  const hasSessionCookie = req.headers.cookie
    ?.split(';')
    .some((part) => part.trim().startsWith(`${AUTH_COOKIE_NAME}=`));
  if (!mutationMethods.has(req.method) || !hasSessionCookie) return next();

  const origin = req.get('origin');
  if (!origin || !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      error: 'Origen no autorizado.',
      message: 'Origen no autorizado.',
    });
  }
  return next();
});

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
