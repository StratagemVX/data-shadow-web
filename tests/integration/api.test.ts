import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../apps/api/src/app.js';

describe('Backend API Integration (Real PostgreSQL / PGlite)', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    const built = await buildApp({
      config: {
        nodeEnv: 'test',
        databaseUrl: 'memory://',
        sessionSecret: 'test-session-secret-0123456789abcdef0123456789abcdef',
        cookieSecure: false,
      },
      logger: false,
    });
    app = built.app;
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves health, readiness, operations, policies, reference-catalog, and OpenAPI docs', async () => {
    const health = await app.inject({ method: 'GET', url: '/api/v1/health' });
    expect(health.statusCode).toBe(200);
    expect(health.json().status).toBe('ok');

    const ready = await app.inject({ method: 'GET', url: '/api/v1/ready' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json().status).toBe('ready');

    const ops = await app.inject({ method: 'GET', url: '/api/v1/operations' });
    expect(ops.statusCode).toBe(200);
    expect(ops.json().count).toBeGreaterThanOrEqual(5);

    const policies = await app.inject({ method: 'GET', url: '/api/v1/policies' });
    expect(policies.statusCode).toBe(200);
    expect(policies.json().count).toBeGreaterThanOrEqual(2);

    const refCat = await app.inject({ method: 'GET', url: '/api/v1/reference-catalog' });
    expect(refCat.statusCode).toBe(200);
    expect(refCat.json().coefficients.length).toBe(15);

    const openapi = await app.inject({ method: 'GET', url: '/api/v1/openapi.json' });
    expect(openapi.statusCode).toBe(200);
    expect(openapi.json().openapi).toBe('3.1.0');
  });

  it('executes minimized recommendations and hybrid reference lookups from DB', async () => {
    const recRes = await app.inject({
      method: 'POST',
      url: '/api/v1/compute/recommendations',
      payload: {
        operationId: 'resource-recommendations',
        policyVersion: '1.0.0',
        ageBand: '25-34',
        broadRegion: 'North America',
        interests: ['privacy-tools', 'developer-security'],
        consentGranted: true,
      },
    });
    expect(recRes.statusCode).toBe(200);
    const recJson = recRes.json();
    expect(recJson.resources.length).toBeGreaterThan(0);
    expect(recJson.serverReceivedFields).not.toContain('email');

    const refRes = await app.inject({
      method: 'POST',
      url: '/api/v1/compute/reference-values',
      payload: {
        operationId: 'hybrid-estimate',
        policyVersion: '1.0.0',
        referenceCategory: 'emergency-reserve-baseline',
        broadRegion: 'Europe',
        consentGranted: true,
      },
    });
    expect(refRes.statusCode).toBe(200);
    expect(refRes.json().coefficient.regionalIndex).toBe(1.05);
  });

  it('supports optional account registration, consent updates, and full deletion', async () => {
    const reg = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { username: 'eval_user_1', password: 'StrongTestPassword!99' },
    });
    expect(reg.statusCode).toBe(201);
    const regBody = reg.json();
    const cookieHeader = reg.headers['set-cookie'];
    expect(cookieHeader).toBeTruthy();

    const rawCookie = Array.isArray(cookieHeader) ? cookieHeader[0]! : cookieHeader!;
    const cookiePair = rawCookie.split(';')[0]!;

    const patch = await app.inject({
      method: 'PATCH',
      url: '/api/v1/account/settings',
      headers: {
        cookie: cookiePair,
        'x-csrf-token': regBody.csrfToken,
      },
      payload: { allowSanitizedActivityLogging: true },
    });
    expect(patch.statusCode).toBe(200);
    expect(patch.json().allowSanitizedActivityLogging).toBe(true);

    const del = await app.inject({
      method: 'DELETE',
      url: '/api/v1/account/data',
      headers: {
        cookie: cookiePair,
        'x-csrf-token': regBody.csrfToken,
      },
    });
    expect(del.statusCode).toBe(200);
    expect(del.json().deleted).toBe(true);
  });
});
