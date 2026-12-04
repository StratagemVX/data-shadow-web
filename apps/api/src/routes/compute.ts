import crypto from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import {
  RecommendationsRequestSchema,
  RecommendationsResponseSchema,
  ReferenceValuesRequestSchema,
  ReferenceValuesResponseSchema,
  type PublicResourceItem,
} from '@datashadow/contracts';
import { measureUtf8Bytes } from '@datashadow/privacy-engine';
import type { DatabaseClient } from '../db.js';
import type { AppConfig } from '../config.js';
import { resolveSessionFromRequest } from '../auth.js';

export function registerComputeRoutes(
  app: FastifyInstance,
  db: DatabaseClient,
  config: AppConfig
): void {
  app.post('/api/v1/compute/recommendations', {
    bodyLimit: 16384,
    schema: {
      description:
        'Retrieves public resource recommendations using strictly minimized P0/P1 inputs (ageBand, broadRegion, interests). Rejects unknown or sensitive fields.',
      tags: ['Compute'],
    },
    handler: async (req, reply) => {
      const start = performance.now();
      const parsed = RecommendationsRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        await db.query(
          `INSERT INTO audit_events (id, user_id, event_type, outcome, detail)
           VALUES ($1, NULL, 'SCHEMA_VALIDATION', 'REJECTED', 'Rejected invalid or over-scoped recommendations payload')`,
          [crypto.randomUUID()]
        );
        return reply.code(400).send({
          error: 'INVALID_MINIMIZED_PAYLOAD',
          message:
            'Request rejected by server schema validation. Only approved minimized fields are permitted.',
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join('.') || '(root)',
            code: i.code,
            message: i.message,
          })),
        });
      }

      const payload = parsed.data;
      const opCheck = await db.query<{ operation_class: string; policy_version: string }>(
        `SELECT operation_class, policy_version FROM operation_definitions WHERE id = $1 LIMIT 1`,
        [payload.operationId]
      );
      const opRow = opCheck.rows[0];
      if (!opRow || opRow.operation_class === 'BLOCKED') {
        return reply.code(403).send({
          error: 'OPERATION_NOT_PERMITTED',
          message: 'Operation is not registered or is blocked by server policy.',
        });
      }

      const resourceRes = await db.query<{
        id: string;
        title: string;
        category: PublicResourceItem['category'];
        broad_region: PublicResourceItem['broadRegion'];
        age_bands: PublicResourceItem['ageBands'];
        summary: string;
        resource_url: string;
        updated_at: string;
      }>(
        `SELECT id, title, category, broad_region, age_bands, summary, resource_url, updated_at
         FROM public_resources
         WHERE category = ANY($1::text[])
           AND (broad_region = $2 OR broad_region = 'Global')
         ORDER BY CASE WHEN broad_region = $2 THEN 0 ELSE 1 END, id ASC
         LIMIT 12`,
        [payload.interests, payload.broadRegion]
      );

      const resources: PublicResourceItem[] = resourceRes.rows.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        broadRegion: r.broad_region,
        ageBands: Array.isArray(r.age_bands) ? r.age_bands : [],
        summary: r.summary,
        resourceUrl: r.resource_url,
        updatedAt: new Date(r.updated_at).toISOString(),
      }));

      const responsePayload = RecommendationsResponseSchema.parse({
        operationId: 'resource-recommendations',
        policyVersion: opRow.policy_version,
        resources,
        serverReceivedFields: Object.keys(payload),
        computedAt: new Date().toISOString(),
      });

      const durationMs = Number((performance.now() - start).toFixed(2));
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      let shouldRecord = session === null;
      if (session) {
        const pref = await db.query<{ allow_sanitized_activity_logging: boolean }>(
          `SELECT allow_sanitized_activity_logging FROM consent_preferences WHERE user_id = $1`,
          [session.userId]
        );
        shouldRecord = pref.rows[0]?.allow_sanitized_activity_logging ?? false;
      }

      if (shouldRecord) {
        await db.query(
          `INSERT INTO execution_metadata
             (id, user_id, operation_id, execution_mode, policy_version, request_bytes_utf8, response_bytes_utf8, duration_ms)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            crypto.randomUUID(),
            session?.userId ?? null,
            payload.operationId,
            'MINIMIZED_REMOTE',
            opRow.policy_version,
            measureUtf8Bytes(payload),
            measureUtf8Bytes(responsePayload),
            durationMs,
          ]
        );
      }

      return responsePayload;
    },
  });

  app.post('/api/v1/compute/reference-values', {
    bodyLimit: 16384,
    schema: {
      description:
        'Returns public regional reference coefficients for hybrid local/remote estimation. Private financial numbers must never be sent.',
      tags: ['Compute'],
    },
    handler: async (req, reply) => {
      const start = performance.now();
      const parsed = ReferenceValuesRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        await db.query(
          `INSERT INTO audit_events (id, user_id, event_type, outcome, detail)
           VALUES ($1, NULL, 'SCHEMA_VALIDATION', 'REJECTED', 'Rejected invalid or over-scoped hybrid reference payload')`,
          [crypto.randomUUID()]
        );
        return reply.code(400).send({
          error: 'INVALID_MINIMIZED_PAYLOAD',
          message:
            'Request rejected by server schema validation. Private numerical inputs must remain on the client.',
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join('.') || '(root)',
            code: i.code,
            message: i.message,
          })),
        });
      }

      const payload = parsed.data;
      const coeffRes = await db.query<{
        category: 'privacy-budget-standard' | 'emergency-reserve-baseline' | 'household-energy-benchmark';
        broad_region:
          | 'North America'
          | 'Europe'
          | 'Asia-Pacific'
          | 'Latin America'
          | 'Middle East & Africa';
        baseline_multiplier: number;
        regional_index: number;
        recommended_ratio: number;
        unit_label: string;
        formula_note: string;
        source_version: string;
        updated_at: string;
      }>(
        `SELECT category, broad_region, baseline_multiplier, regional_index, recommended_ratio,
                unit_label, formula_note, source_version, updated_at
         FROM reference_coefficients
         WHERE category = $1 AND broad_region = $2
         LIMIT 1`,
        [payload.referenceCategory, payload.broadRegion]
      );

      const row = coeffRes.rows[0];
      if (!row) {
        return reply.code(404).send({
          error: 'REFERENCE_NOT_FOUND',
          message: 'No reference coefficient found for the requested category and region.',
        });
      }

      const responsePayload = ReferenceValuesResponseSchema.parse({
        operationId: 'hybrid-estimate',
        policyVersion: payload.policyVersion,
        coefficient: {
          category: row.category,
          broadRegion: row.broad_region,
          baselineMultiplier: row.baseline_multiplier,
          regionalIndex: row.regional_index,
          recommendedRatio: row.recommended_ratio,
          unitLabel: row.unit_label,
          formulaNote: row.formula_note,
          sourceVersion: row.source_version,
          updatedAt: new Date(row.updated_at).toISOString(),
        },
        serverReceivedFields: Object.keys(payload),
        computedAt: new Date().toISOString(),
      });

      const durationMs = Number((performance.now() - start).toFixed(2));
      const session = await resolveSessionFromRequest(db, req, config.sessionSecret);
      let shouldRecord = session === null;
      if (session) {
        const pref = await db.query<{ allow_sanitized_activity_logging: boolean }>(
          `SELECT allow_sanitized_activity_logging FROM consent_preferences WHERE user_id = $1`,
          [session.userId]
        );
        shouldRecord = pref.rows[0]?.allow_sanitized_activity_logging ?? false;
      }

      if (shouldRecord) {
        await db.query(
          `INSERT INTO execution_metadata
             (id, user_id, operation_id, execution_mode, policy_version, request_bytes_utf8, response_bytes_utf8, duration_ms)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            crypto.randomUUID(),
            session?.userId ?? null,
            payload.operationId,
            'HYBRID',
            payload.policyVersion,
            measureUtf8Bytes(payload),
            measureUtf8Bytes(responsePayload),
            durationMs,
          ]
        );
      }

      return responsePayload;
    },
  });
}
