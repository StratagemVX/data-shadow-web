import crypto from 'node:crypto';

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  host: string;
  port: number;
  corsOrigins: string[];
  databaseUrl: string;
  sessionSecret: string;
  cookieSecure: boolean;
  rateLimitMax: number;
  rateLimitWindowMs: number;
}

const PLACEHOLDER_SECRETS = new Set([
  'replace-with-at-least-32-byte-random-hex-secret-for-local-dev',
  'changeme',
  'secret',
]);

export function loadConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const rawEnv = overrides.nodeEnv ?? process.env.NODE_ENV ?? 'development';
  const nodeEnv: AppConfig['nodeEnv'] =
    rawEnv === 'production' || rawEnv === 'test' ? rawEnv : 'development';

  const envSecret = process.env.SESSION_SECRET ?? '';
  let sessionSecret = overrides.sessionSecret ?? envSecret;

  if (nodeEnv === 'production') {
    if (sessionSecret.length < 32 || PLACEHOLDER_SECRETS.has(sessionSecret)) {
      throw new Error(
        'FATAL: SESSION_SECRET must be set to a random value of at least 32 characters in production.'
      );
    }
  } else if (!sessionSecret || PLACEHOLDER_SECRETS.has(sessionSecret)) {
    // Ephemeral per-process secret for local development/testing when .env is absent
    sessionSecret = crypto.randomBytes(32).toString('hex');
  }

  const corsRaw =
    process.env.CORS_ORIGIN ?? 'http://127.0.0.1:5173,http://localhost:5173';
  const corsOrigins =
    overrides.corsOrigins ??
    corsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  return {
    nodeEnv,
    host: overrides.host ?? process.env.API_HOST ?? '127.0.0.1',
    port: overrides.port ?? Number(process.env.API_PORT ?? '3001'),
    corsOrigins,
    databaseUrl:
      overrides.databaseUrl ??
      process.env.DATABASE_URL ??
      'pglite://./.data/pglite',
    sessionSecret,
    cookieSecure:
      overrides.cookieSecure ??
      (process.env.COOKIE_SECURE === 'true' || nodeEnv === 'production'),
    rateLimitMax:
      overrides.rateLimitMax ?? Number(process.env.RATE_LIMIT_MAX ?? '120'),
    rateLimitWindowMs:
      overrides.rateLimitWindowMs ??
      Number(process.env.RATE_LIMIT_WINDOW_MS ?? '60000'),
  };
}
