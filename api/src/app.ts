import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import type { ApiHealth } from '@techinator/shared';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: process.env.WEB_ORIGIN?.split(',') ?? 'http://localhost:5173' }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (_request, response) => {
    const body: ApiHealth = {
      status: 'ok',
      service: 'techinator-api',
      timestamp: new Date().toISOString(),
    };
    response.json(body);
  });

  return app;
}
