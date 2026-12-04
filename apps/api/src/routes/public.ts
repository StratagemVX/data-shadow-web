import type { FastifyInstance } from 'fastify';
import type { DatabaseClient } from '../db.js';
import { resolveSessionFromRequest } from '../auth.js';
import type { AppConfig } from '../config.js';

export function registerPublicRoutes(
  app: FastifyInstance,
  db: DatabaseClient,
  config: AppConfig
): void {
  app.get('/api/v1/health', {
    schema: {
      description: 'Liveness check returning service status without sensitive configuration details.',
      tags: ['System'],
    },
    handler: async () => {
      return {
        status: 'ok',
        service: 'datashadow-api',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      };
    },
  });

  app.get('/api/v1/ready', {
    schema: {
      description: 'Readiness check verifying PostgreSQL connectivity.',
      tags: ['System'],
    },
    handler: async (_req, reply) => {
      try {
        await db.query('SELECT 1 AS ready');
        return { status: 'ready', timestamp: new Date().toISOString() };
      } catch {
        return reply.code(503).send({
          status: 'unavailable',
          error: 'DATABASE_UNAVAILABLE',
        });
      }
    },
  });

  app.get('/api/v1/operations', {
    schema: {
      description: 'Returns registered computation definitions and allowed sensitivity classes.',
      tags: ['Governance'],
    },
    handler: async () => {
      const res = await db.query<{ definition_json: Record<string, unknown> }>(
        `SELECT definition_json FROM operation_definitions ORDER BY id ASC`
      );
      return {
        operations: res.rows.map((r) => r.definition_json),
        count: res.rows.length,
      };
    },
  });

  app.get('/api/v1/policies', {
    schema: {
      description: 'Returns versioned privacy policy rules stored in the database.',
      tags: ['Governance'],
    },
    handler: async () => {
      const res = await db.query<{ rules_json: Record<string, unknown>; is_default: boolean }>(
        `SELECT rules_json, is_default FROM privacy_policies ORDER BY is_default DESC, id ASC`
      );
      return {
        policies: res.rows.map((r) => ({
          ...r.rules_json,
          isDefault: r.is_default,
        })),
        count: res.rows.length,
      };
    },
  });

  app.get('/api/v1/reference-catalog', {
    schema: {
      description:
        'Public non-sensitive reference coefficients and catalog timestamp safe for offline PWA caching.',
      tags: ['Governance'],
    },
    handler: async (_req, reply) => {
      const res = await db.query<{
        category: string;
        broad_region: string;
        baseline_multiplier: number;
        regional_index: number;
        recommended_ratio: number;
        unit_label: string;
        formula_note: string;
        source_version: string;
        updated_at: string;
      }>(
        `SELECT category, broad_region, baseline_multiplier, regional_index,
                recommended_ratio, unit_label, formula_note, source_version, updated_at
         FROM reference_coefficients
         ORDER BY category ASC, broad_region ASC`
      );
      reply.header('Cache-Control', 'public, max-age=300');
      return {
        cachedAt: new Date().toISOString(),
        coefficients: res.rows.map((r) => ({
          category: r.category,
          broadRegion: r.broad_region,
          baselineMultiplier: r.baseline_multiplier,
          regionalIndex: r.regional_index,
          recommendedRatio: r.recommended_ratio,
          unitLabel: r.unit_label,
          formulaNote: r.formula_note,
          sourceVersion: r.source_version,
          updatedAt: r.updated_at,
        })),
      };
    },
  });

  app.get('/api/v1/activity', {
    schema: {
      description:
        'Returns sanitized execution metadata (byte sizes, mode, policy version) with zero personal inputs.',
      tags: ['Governance'],
    },
    handler: async (req) => {
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      const res = session
        ? await db.query<{
            id: string;
            operation_id: string;
            execution_mode: string;
            policy_version: string;
            request_bytes_utf8: number;
            response_bytes_utf8: number;
            duration_ms: number;
            created_at: string;
          }>(
            `SELECT id, operation_id, execution_mode, policy_version,
                    request_bytes_utf8, response_bytes_utf8, duration_ms, created_at
             FROM execution_metadata
             WHERE user_id = $1 OR user_id IS NULL
             ORDER BY created_at DESC
             LIMIT 30`,
            [session.userId]
          )
        : await db.query<{
            id: string;
            operation_id: string;
            execution_mode: string;
            policy_version: string;
            request_bytes_utf8: number;
            response_bytes_utf8: number;
            duration_ms: number;
            created_at: string;
          }>(
            `SELECT id, operation_id, execution_mode, policy_version,
                    request_bytes_utf8, response_bytes_utf8, duration_ms, created_at
             FROM execution_metadata
             WHERE user_id IS NULL
             ORDER BY created_at DESC
             LIMIT 20`
          );

      return {
        scopedToAuthenticatedUser: Boolean(session),
        events: res.rows.map((row) => ({
          id: row.id,
          operationId: row.operation_id,
          executionMode: row.execution_mode,
          policyVersion: row.policy_version,
          requestBytesUtf8: row.request_bytes_utf8,
          responseBytesUtf8: row.response_bytes_utf8,
          durationMs: row.duration_ms,
          createdAt: row.created_at,
        })),
      };
    },
  });
}
