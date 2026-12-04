import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { loadConfig, type AppConfig } from './config.js';
import { createDatabaseClient, runMigrations, type DatabaseClient } from './db.js';
import { seedDatabase } from './seed.js';
import { registerPublicRoutes } from './routes/public.js';
import { registerComputeRoutes } from './routes/compute.js';
import { registerAuthAndAccountRoutes } from './routes/auth-account.js';

export interface BuildAppOptions {
  config?: Partial<AppConfig>;
  db?: DatabaseClient;
  autoMigrateAndSeed?: boolean;
  logger?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<{
  app: FastifyInstance;
  db: DatabaseClient;
  config: AppConfig;
}> {
  const config = loadConfig(options.config);
  const db = options.db ?? (await createDatabaseClient(config.databaseUrl));

  if (options.autoMigrateAndSeed !== false) {
    await runMigrations(db);
    await seedDatabase(db);
  }

  const app = Fastify({
    logger:
      options.logger === false
        ? false
        : {
            level: config.nodeEnv === 'production' ? 'info' : 'warn',
            redact: {
              paths: [
                'req.headers.cookie',
                'req.headers.authorization',
                'req.headers["x-csrf-token"]',
                '*.password',
                '*.token',
                '*.sessionSecret',
              ],
              censor: '[REDACTED]',
            },
          },
    bodyLimit: 32768,
    requestTimeout: 10000,
  });

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
      },
    },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginResourcePolicy: { policy: 'same-site' },
  });

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (config.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('CORS_ORIGIN_DENIED'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  });

  await app.register(cookie);

  await app.register(rateLimit, {
    max: config.rateLimitMax,
    timeWindow: config.rateLimitWindowMs,
  });

  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'DataShadow Web API',
        version: '1.0.0',
        description:
          'Purpose-limited API for DataShadow Web. Accepts only minimized P0/P1 representations and optional pseudonymous account preferences.',
      },
      tags: [
        { name: 'System', description: 'Health and readiness checks' },
        { name: 'Governance', description: 'Operations, policies, and public reference catalog' },
        { name: 'Compute', description: 'Purpose-limited remote and hybrid endpoints' },
        { name: 'Account', description: 'Optional authenticated consent management' },
      ],
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/v1/docs',
  });

  app.get('/api/v1/openapi.json', async () => app.swagger());

  app.addHook('onSend', async (_req, reply, payload) => {
    reply.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    reply.header('X-Content-Type-Options', 'nosniff');
    return payload;
  });

  app.setErrorHandler((error: FastifyError, _req, reply) => {
    const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
    if (error.message === 'CORS_ORIGIN_DENIED') {
      return reply.code(403).send({
        error: 'CORS_ORIGIN_DENIED',
        message: 'Origin is not in the configured allowlist.',
      });
    }
    if (statusCode === 429) {
      return reply.code(429).send({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Retry shortly.',
      });
    }
    if (statusCode >= 500) {
      return reply.code(500).send({
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An internal processing error occurred.',
      });
    }
    return reply.code(statusCode).send({
      error: error.code || 'REQUEST_ERROR',
      message: error.message || 'Request could not be processed.',
    });
  });

  registerPublicRoutes(app, db, config);
  registerComputeRoutes(app, db, config);
  registerAuthAndAccountRoutes(app, db, config);

  app.addHook('onClose', async () => {
    if (!options.db) {
      await db.close();
    }
  });

  return { app, db, config };
}
