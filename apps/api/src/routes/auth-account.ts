import crypto from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import {
  AuthCredentialsSchema,
  UpdateAccountSettingsSchema,
} from '@datashadow/contracts';
import type { DatabaseClient } from '../db.js';
import type { AppConfig } from '../config.js';
import {
  SESSION_COOKIE_NAME,
  createSession,
  hashPassword,
  hashSessionToken,
  resolveSessionFromRequest,
  verifyCsrfHeader,
  verifyPassword,
} from '../auth.js';

export function registerAuthAndAccountRoutes(
  app: FastifyInstance,
  db: DatabaseClient,
  config: AppConfig
): void {
  const cookieOptions = {
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: config.cookieSecure,
  };

  app.post('/api/v1/auth/register', {
    bodyLimit: 8192,
    config: {
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: {
      description: 'Creates an optional persistent account for consent preferences without collecting raw PII.',
      tags: ['Account'],
    },
    handler: async (req, reply) => {
      const parsed = AuthCredentialsSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'INVALID_CREDENTIALS_FORMAT',
          message: 'Username (3-48 safe characters) and password (min 8 characters) are required.',
        });
      }

      const { username, password } = parsed.data;
      const existing = await db.query<{ id: string }>(
        `SELECT id FROM users WHERE username = $1 LIMIT 1`,
        [username]
      );
      if (existing.rows.length > 0) {
        return reply.code(409).send({
          error: 'USERNAME_TAKEN',
          message: 'An account with that username already exists.',
        });
      }

      const userId = crypto.randomUUID();
      const passwordHash = await hashPassword(password);

      await db.query(
        `INSERT INTO users (id, username, password_hash) VALUES ($1, $2, $3)`,
        [userId, username, passwordHash]
      );
      await db.query(
        `INSERT INTO consent_preferences (user_id) VALUES ($1)`,
        [userId]
      );

      const session = await createSession(db, userId, config.sessionSecret);
      reply.setCookie(SESSION_COOKIE_NAME, session.rawToken, {
        ...cookieOptions,
        expires: session.expiresAt,
      });

      await db.query(
        `INSERT INTO audit_events (id, user_id, event_type, outcome, detail)
         VALUES ($1, $2, 'AUTH_REGISTER', 'SUCCESS', 'Account registered')`,
        [crypto.randomUUID(), userId]
      );

      return reply.code(201).send({
        authenticated: true,
        user: { id: userId, username },
        csrfToken: session.csrfToken,
      });
    },
  });

  app.post('/api/v1/auth/login', {
    bodyLimit: 8192,
    config: {
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: {
      description: 'Authenticates an existing account and sets an HttpOnly session cookie.',
      tags: ['Account'],
    },
    handler: async (req, reply) => {
      const parsed = AuthCredentialsSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'INVALID_CREDENTIALS_FORMAT',
          message: 'Valid username and password are required.',
        });
      }

      const { username, password } = parsed.data;
      const userRes = await db.query<{ id: string; username: string; password_hash: string }>(
        `SELECT id, username, password_hash FROM users WHERE username = $1 LIMIT 1`,
        [username]
      );
      const user = userRes.rows[0];
      if (!user || !(await verifyPassword(password, user.password_hash))) {
        return reply.code(401).send({
          error: 'AUTHENTICATION_FAILED',
          message: 'Invalid username or password.',
        });
      }

      const session = await createSession(db, user.id, config.sessionSecret);
      reply.setCookie(SESSION_COOKIE_NAME, session.rawToken, {
        ...cookieOptions,
        expires: session.expiresAt,
      });

      await db.query(
        `INSERT INTO audit_events (id, user_id, event_type, outcome, detail)
         VALUES ($1, $2, 'AUTH_LOGIN', 'SUCCESS', 'Session issued')`,
        [crypto.randomUUID(), user.id]
      );

      return {
        authenticated: true,
        user: { id: user.id, username: user.username },
        csrfToken: session.csrfToken,
      };
    },
  });

  app.post('/api/v1/auth/logout', {
    schema: {
      description: 'Revokes the current session in PostgreSQL and clears the session cookie.',
      tags: ['Account'],
    },
    handler: async (req, reply) => {
      const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
      if (rawToken && typeof rawToken === 'string') {
        const tokenHash = hashSessionToken(rawToken, config.sessionSecret);
        await db.query(
          `UPDATE sessions SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL`,
          [tokenHash]
        );
      }
      reply.clearCookie(SESSION_COOKIE_NAME, cookieOptions);
      return { authenticated: false };
    },
  });

  app.get('/api/v1/auth/me', {
    schema: {
      description: 'Returns the authenticated account summary and active CSRF token if signed in.',
      tags: ['Account'],
    },
    handler: async (req) => {
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      if (!session) {
        return { authenticated: false, user: null };
      }
      return {
        authenticated: true,
        user: { id: session.userId, username: session.username },
        csrfToken: session.csrfToken,
      };
    },
  });

  app.get('/api/v1/account/settings', {
    schema: {
      description: 'Returns persisted consent preferences for the authenticated user only.',
      tags: ['Account'],
    },
    handler: async (req, reply) => {
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      if (!session) {
        return reply.code(401).send({
          error: 'UNAUTHORIZED',
          message: 'Authentication required.',
        });
      }

      const res = await db.query<{
        allow_minimized_remote_recommendations: boolean;
        allow_hybrid_reference_lookup: boolean;
        allow_sanitized_activity_logging: boolean;
        allow_offline_public_cache: boolean;
        consent_version: string;
        updated_at: string;
      }>(
        `SELECT allow_minimized_remote_recommendations, allow_hybrid_reference_lookup,
                allow_sanitized_activity_logging, allow_offline_public_cache,
                consent_version, updated_at
         FROM consent_preferences
         WHERE user_id = $1
         LIMIT 1`,
        [session.userId]
      );

      const row = res.rows[0];
      if (!row) {
        return {
          allowMinimizedRemoteRecommendations: true,
          allowHybridReferenceLookup: true,
          allowSanitizedActivityLogging: false,
          allowOfflinePublicCache: true,
          consentVersion: '1.0.0',
          updatedAt: new Date().toISOString(),
        };
      }

      return {
        allowMinimizedRemoteRecommendations: row.allow_minimized_remote_recommendations,
        allowHybridReferenceLookup: row.allow_hybrid_reference_lookup,
        allowSanitizedActivityLogging: row.allow_sanitized_activity_logging,
        allowOfflinePublicCache: row.allow_offline_public_cache,
        consentVersion: row.consent_version,
        updatedAt: new Date(row.updated_at).toISOString(),
      };
    },
  });

  app.patch('/api/v1/account/settings', {
    bodyLimit: 4096,
    schema: {
      description: 'Updates consent preferences for the authenticated user (requires valid X-CSRF-Token).',
      tags: ['Account'],
    },
    handler: async (req, reply) => {
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      if (!session) {
        return reply.code(401).send({
          error: 'UNAUTHORIZED',
          message: 'Authentication required.',
        });
      }
      if (!verifyCsrfHeader(req, session, reply)) return;

      const parsed = UpdateAccountSettingsSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'INVALID_SETTINGS_PAYLOAD',
          message: 'Only recognized boolean consent preferences may be updated.',
        });
      }

      const currentRes = await db.query<{
        allow_minimized_remote_recommendations: boolean;
        allow_hybrid_reference_lookup: boolean;
        allow_sanitized_activity_logging: boolean;
        allow_offline_public_cache: boolean;
      }>(
        `SELECT allow_minimized_remote_recommendations, allow_hybrid_reference_lookup,
                allow_sanitized_activity_logging, allow_offline_public_cache
         FROM consent_preferences WHERE user_id = $1`,
        [session.userId]
      );
      const cur = currentRes.rows[0] ?? {
        allow_minimized_remote_recommendations: true,
        allow_hybrid_reference_lookup: true,
        allow_sanitized_activity_logging: false,
        allow_offline_public_cache: true,
      };

      const next = {
        rec:
          parsed.data.allowMinimizedRemoteRecommendations ??
          cur.allow_minimized_remote_recommendations,
        hyb:
          parsed.data.allowHybridReferenceLookup ?? cur.allow_hybrid_reference_lookup,
        log:
          parsed.data.allowSanitizedActivityLogging ??
          cur.allow_sanitized_activity_logging,
        off: parsed.data.allowOfflinePublicCache ?? cur.allow_offline_public_cache,
      };

      await db.query(
        `INSERT INTO consent_preferences
           (user_id, allow_minimized_remote_recommendations, allow_hybrid_reference_lookup,
            allow_sanitized_activity_logging, allow_offline_public_cache, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           allow_minimized_remote_recommendations = EXCLUDED.allow_minimized_remote_recommendations,
           allow_hybrid_reference_lookup = EXCLUDED.allow_hybrid_reference_lookup,
           allow_sanitized_activity_logging = EXCLUDED.allow_sanitized_activity_logging,
           allow_offline_public_cache = EXCLUDED.allow_offline_public_cache,
           updated_at = NOW()`,
        [session.userId, next.rec, next.hyb, next.log, next.off]
      );

      return {
        allowMinimizedRemoteRecommendations: next.rec,
        allowHybridReferenceLookup: next.hyb,
        allowSanitizedActivityLogging: next.log,
        allowOfflinePublicCache: next.off,
        consentVersion: '1.0.0',
        updatedAt: new Date().toISOString(),
      };
    },
  });

  app.delete('/api/v1/account/data', {
    schema: {
      description: 'Deletes the authenticated user account, sessions, preferences, and metadata.',
      tags: ['Account'],
    },
    handler: async (req, reply) => {
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      if (!session) {
        return reply.code(401).send({
          error: 'UNAUTHORIZED',
          message: 'Authentication required.',
        });
      }
      if (!verifyCsrfHeader(req, session, reply)) return;

      await db.query(`DELETE FROM users WHERE id = $1`, [session.userId]);
      reply.clearCookie(SESSION_COOKIE_NAME, cookieOptions);
      return {
        deleted: true,
        message: 'Account and associated metadata removed from PostgreSQL.',
      };
    },
  });
}
