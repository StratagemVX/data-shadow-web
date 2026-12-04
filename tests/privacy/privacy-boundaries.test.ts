import fs from 'node:fs/promises';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../apps/api/src/app.js';
import type { DatabaseClient } from '../../apps/api/src/db.js';

describe('Privacy Boundary Enforcement Tests', () => {
  let app: FastifyInstance;
  let db: DatabaseClient;

  beforeAll(async () => {
    const built = await buildApp({
      config: {
        nodeEnv: 'test',
        databaseUrl: 'memory://',
        sessionSecret: 'privacy-test-secret-0123456789abcdef0123456789abcdef',
        cookieSecure: false,
      },
      logger: false,
    });
    app = built.app;
    db = built.db;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects requests containing raw personal fields or unexpected properties (HTTP 400)', async () => {
    const res1 = await app.inject({
      method: 'POST',
      url: '/api/v1/compute/recommendations',
      payload: {
        operationId: 'resource-recommendations',
        policyVersion: '1.0.0',
        ageBand: '25-34',
        broadRegion: 'North America',
        interests: ['privacy-tools'],
        consentGranted: true,
        email: 'aarav.nair.demo@synthetic.invalid',
        dateOfBirth: '1997-08-14',
      },
    });
    expect(res1.statusCode).toBe(400);
    expect(res1.json().error).toBe('INVALID_MINIMIZED_PAYLOAD');

    const res2 = await app.inject({
      method: 'POST',
      url: '/api/v1/compute/reference-values',
      payload: {
        operationId: 'hybrid-estimate',
        policyVersion: '1.0.0',
        referenceCategory: 'emergency-reserve-baseline',
        broadRegion: 'North America',
        consentGranted: true,
        monthlyIncome: 5200,
        syntheticNationalId: 'SYNTH-ID-9942-001',
      },
    });
    expect(res2.statusCode).toBe(400);
    expect(res2.json().error).toBe('INVALID_MINIMIZED_PAYLOAD');
  });

  it('rejects requests when consentGranted is false', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/compute/recommendations',
      payload: {
        operationId: 'resource-recommendations',
        policyVersion: '1.0.0',
        ageBand: '25-34',
        broadRegion: 'Europe',
        interests: ['privacy-tools'],
        consentGranted: false,
      },
    });
    expect(res.statusCode).toBe(400);
  });

  it('ensures no raw personal profile table exists in PostgreSQL', async () => {
    const tables = await db.query<{ tablename: string }>(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`
    );
    const names = tables.rows.map((r) => r.tablename.toLowerCase());
    expect(names).not.toContain('raw_personal_profiles');
    expect(names).not.toContain('rawpersonalprofiles');
    expect(names).toContain('public_resources');
    expect(names).toContain('execution_metadata');
  });

  it('ensures Service Worker explicitly excludes compute, auth, account, and POST requests', async () => {
    const swPath = path.resolve(process.cwd(), 'apps', 'web', 'public', 'sw.js');
    const swSource = await fs.readFile(swPath, 'utf8');
    expect(swSource).toContain("req.method !== 'GET'");
    expect(swSource).toContain('/api/v1/compute');
    expect(swSource).toContain('/api/v1/auth');
    expect(swSource).toContain('/api/v1/account');
  });
});
