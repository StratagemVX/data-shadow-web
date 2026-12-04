import crypto from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DatabaseClient } from './db.js';

export const SESSION_COOKIE_NAME = 'ds_session';
const SESSION_TTL_HOURS = 12;

const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, SCRYPT_OPTIONS, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const expected = Buffer.from(hexKey, 'hex');
  const actual = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, SCRYPT_OPTIONS, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function hashSessionToken(token: string, sessionSecret: string): string {
  return crypto.createHmac('sha256', sessionSecret).update(token).digest('hex');
}

export interface AuthenticatedSession {
  sessionId: string;
  userId: string;
  username: string;
  csrfToken: string;
}

export async function createSession(
  db: DatabaseClient,
  userId: string,
  sessionSecret: string
): Promise<{ rawToken: string; csrfToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken, sessionSecret);
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000);

  await db.query(
    `INSERT INTO sessions (id, user_id, token_hash, csrf_token, expires_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [sessionId, userId, tokenHash, csrfToken, expiresAt.toISOString()]
  );

  return { rawToken, csrfToken, expiresAt };
}

export async function resolveSessionFromRequest(
  db: DatabaseClient,
  req: FastifyRequest,
  sessionSecret: string
): Promise<AuthenticatedSession | null> {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 32) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken, sessionSecret);
  const res = await db.query<{
    session_id: string;
    user_id: string;
    username: string;
    csrf_token: string;
    expires_at: string;
    revoked_at: string | null;
  }>(
    `SELECT s.id AS session_id, s.user_id, u.username, s.csrf_token, s.expires_at, s.revoked_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
     LIMIT 1`,
    [tokenHash]
  );

  const row = res.rows[0];
  if (!row) return null;
  if (row.revoked_at !== null) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) return null;

  return {
    sessionId: row.session_id,
    userId: row.user_id,
    username: row.username,
    csrfToken: row.csrf_token,
  };
}

export function verifyCsrfHeader(
  req: FastifyRequest,
  session: AuthenticatedSession,
  reply: FastifyReply
): boolean {
  const headerToken = req.headers['x-csrf-token'];
  if (typeof headerToken !== 'string' || headerToken.length !== session.csrfToken.length) {
    reply.code(403).send({
      error: 'CSRF_VERIFICATION_FAILED',
      message: 'Missing or invalid X-CSRF-Token header.',
    });
    return false;
  }
  const expected = Buffer.from(session.csrfToken, 'utf8');
  const provided = Buffer.from(headerToken, 'utf8');
  if (!crypto.timingSafeEqual(expected, provided)) {
    reply.code(403).send({
      error: 'CSRF_VERIFICATION_FAILED',
      message: 'Missing or invalid X-CSRF-Token header.',
    });
    return false;
  }
  return true;
}
