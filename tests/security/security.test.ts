import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../apps/api/src/app.js';
import { loadConfig } from '../../apps/api/src/config.js';

describe('Authorized Local Security Verification', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    const built = await buildApp({
      config: {
        nodeEnv: 'test',
        databaseUrl: 'memory://',
        corsOrigins: ['http://127.0.0.1:5173'],
        sessionSecret: 'security-test-secret-0123456789abcdef0123456789abcdef',
        cookieSecure: false,
      },
      logger: false,
    });
    app = built.app;
  });

  afterAll(async () => {
    await app.close();
  });

  it('denies unauthenticated access to account endpoints', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/account/settings' });
    expect(res.statusCode).toBe(401);
  });

  it('enforces cross-account isolation and CSRF protection between two synthetic accounts', async () => {
    const regA = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { username: 'tenant_alpha', password: 'AlphaPassword!2026' },
    });
    const regB = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { username: 'tenant_beta', password: 'BetaPassword!2026' },
    });

    const cookieA = String(regA.headers['set-cookie']).split(';')[0]!;
    const cookieB = String(regB.headers['set-cookie']).split(';')[0]!;
    const csrfA = regA.json().csrfToken as string;
    const csrfB = regB.json().csrfToken as string;

    // Missing CSRF header must fail with 403
    const missingCsrf = await app.inject({
      method: 'PATCH',
      url: '/api/v1/account/settings',
      headers: { cookie: cookieA },
      payload: { allowHybridReferenceLookup: false },
    });
    expect(missingCsrf.statusCode).toBe(403);

    // Using User B's CSRF token on User A's session cookie must fail with 403
    const wrongCsrf = await app.inject({
      method: 'PATCH',
      url: '/api/v1/account/settings',
      headers: { cookie: cookieA, 'x-csrf-token': csrfB },
      payload: { allowHybridReferenceLookup: false },
    });
    expect(wrongCsrf.statusCode).toBe(403);

    // Updating User A does not affect User B
    await app.inject({
      method: 'PATCH',
      url: '/api/v1/account/settings',
      headers: { cookie: cookieA, 'x-csrf-token': csrfA },
      payload: { allowHybridReferenceLookup: false },
    });

    const settingsB = await app.inject({
      method: 'GET',
      url: '/api/v1/account/settings',
      headers: { cookie: cookieB },
    });
    expect(settingsB.statusCode).toBe(200);
    expect(settingsB.json().allowHybridReferenceLookup).toBe(true);

    // Logout revokes session token server-side
    await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      headers: { cookie: cookieA },
    });
    const afterLogout = await app.inject({
      method: 'GET',
      url: '/api/v1/account/settings',
      headers: { cookie: cookieA },
    });
    expect(afterLogout.statusCode).toBe(401);
  });

  it('sets restrictive browser security headers and enforces CORS & body limits', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/health',
      headers: { origin: 'https://untrusted.example.com' },
    });
    expect(res.statusCode).toBe(403);

    const ok = await app.inject({ method: 'GET', url: '/api/v1/health' });
    expect(ok.headers['x-frame-options']).toBe('DENY');
    expect(ok.headers['x-content-type-options']).toBe('nosniff');
    expect(ok.headers['content-security-policy']).toContain("default-src 'self'");
    expect(ok.headers['permissions-policy']).toContain('camera=()');

    const hugePayload = {
      operationId: 'resource-recommendations',
      policyVersion: '1.0.0',
      ageBand: '25-34',
      broadRegion: 'North America',
      interests: ['privacy-tools'],
      consentGranted: true,
      padding: 'x'.repeat(25000),
    };
    const tooLarge = await app.inject({
      method: 'POST',
      url: '/api/v1/compute/recommendations',
      payload: hugePayload,
    });
    expect(tooLarge.statusCode).toBe(413);
  });

  it('rejects weak or placeholder SESSION_SECRET in production mode', () => {
    expect(() =>
      loadConfig({
        nodeEnv: 'production',
        sessionSecret: 'replace-with-at-least-32-byte-random-hex-secret-for-local-dev',
      })
    ).toThrow(/SESSION_SECRET/);
  });
});
