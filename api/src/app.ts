import cors from 'cors';
import express, { type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import type { ApiHealth } from '@techinator/shared';
import type { z } from 'zod';
import { createDefaultStore } from './postgres.js';
import { MemoryStore, type TechinatorStore } from './store.js';
import {
  deleteNetworkSchema,
  entryParamsSchema,
  networkQuerySchema,
  networkSchema,
  resultSchema,
  submissionSchema,
} from './validation.js';

const asyncHandler = (handler: RequestHandler): RequestHandler => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next);
};

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    const error = new Error('Please check the submitted fields.') as Error & { status?: number };
    error.status = 400;
    throw error;
  }
  return result.data;
}

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

const submissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Submission limit reached. Please try again later.' },
});

export function createApp(store?: TechinatorStore) {
  const app = express();
  const repository = store ?? (process.env.DATABASE_URL ? createDefaultStore() : new MemoryStore());
  const allowedOrigins = (process.env.WEB_ORIGIN ?? 'http://localhost:5173').split(',').map((origin) => origin.trim());

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
    methods: ['GET', 'POST', 'DELETE'],
    maxAge: 600,
  }));
  app.use(express.json({ limit: '16kb', strict: true }));

  app.get('/health', (_request, response) => {
    const body: ApiHealth = { status: 'ok', service: 'techinator-api', timestamp: new Date().toISOString() };
    response.json(body);
  });

  app.get('/api/stats', asyncHandler(async (_request, response) => {
    response.json({ plays: await repository.getPlays() });
  }));

  app.post('/api/plays', writeLimiter, asyncHandler(async (_request, response) => {
    response.status(201).json({ plays: await repository.incrementPlays() });
  }));

  app.post('/api/results', writeLimiter, asyncHandler(async (request, response) => {
    const result = parse(resultSchema, request.body);
    await repository.recordResult(result);
    response.status(201).json({ ok: true });
  }));

  app.get('/api/entries/:entryId/stats', asyncHandler(async (request, response) => {
    const { entryId } = parse(entryParamsSchema, request.params);
    response.json(await repository.getEntryStats(entryId));
  }));

  app.get('/api/leaderboard/stumps', asyncHandler(async (_request, response) => {
    response.json({ entries: await repository.getStumps(25) });
  }));

  app.post('/api/submissions', submissionLimiter, asyncHandler(async (request, response) => {
    const submission = parse(submissionSchema, request.body);
    const saved = await repository.addSubmission(submission);
    response.status(202).json({ ok: true, id: saved.id });
  }));

  app.post('/api/network', submissionLimiter, asyncHandler(async (request, response) => {
    const profile = parse(networkSchema, request.body);
    const saved = await repository.addNetworkProfile(profile);
    response.status(201).json({
      id: saved.id,
      deleteToken: saved.deleteToken,
      message: 'Save your deletion token. It cannot be recovered later.',
    });
  }));

  app.get('/api/network', asyncHandler(async (request, response) => {
    const filter = parse(networkQuerySchema, request.query);
    response.json({ profiles: await repository.listNetworkProfiles(filter, 100) });
  }));

  app.delete('/api/network', writeLimiter, asyncHandler(async (request, response) => {
    const { deleteToken } = parse(deleteNetworkSchema, request.body);
    await repository.deleteNetworkProfile(deleteToken);
    response.json({ ok: true });
  }));

  app.use((_request, response) => {
    response.status(404).json({ error: 'Not found.' });
  });

  app.use(((error, _request, response, _next) => {
    const status = typeof error?.status === 'number' && error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error('Request failed:', error instanceof Error ? error.message : 'Unknown error');
    response.status(status).json({ error: status === 500 ? 'Something went wrong.' : error.message });
  }) satisfies express.ErrorRequestHandler);

  return app;
}
