import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import routes from './routes';
import { env } from './config/env';

const ALLOWED_ORIGINS =
  env.NODE_ENV === 'production'
    ? ['https://devapp.synexumlabs.com', 'https://app.synexumlabs.com']
    : [
        'http://localhost:5173',
        'http://localhost:3000',
      ];

const app = express();

// 1. Security headers
app.use(helmet());

// 2. CORS
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));

// 3. Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Request logger
app.use(requestLogger);

// 5. Health check — no auth, no versioning
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', env: env.NODE_ENV });
});

// 6. API routes
app.use(routes);

// 7. 404 — unmatched routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found' },
  });
});

// 8. Global error handler — must be last
app.use(errorHandler);

export default app;
