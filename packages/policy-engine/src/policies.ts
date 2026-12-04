import type { ConsentPreferences, PolicyRule } from '@datashadow/contracts';

export const DEFAULT_PRIVACY_POLICY: PolicyRule = {
  id: 'policy-zero-trust-v1',
  version: '1.0.0',
  name: 'Zero-Trust Browser-First Default',
  description:
    'Requires local execution for P2-P4 inputs, allows P0-P1 derived categories for remote lookups only with explicit consent, and blocks unminimized transmission.',
  maxOutboundSensitivity: 'P1',
  requireExplicitConsentForRemote: true,
  preferLocalExecution: true,
  blockUnknownFieldsOutbound: true,
  allowCachedReferenceOffline: true,
  maxCachedReferenceAgeMinutes: 1440,
};

export const STRICT_LOCAL_ONLY_POLICY: PolicyRule = {
  id: 'policy-strict-local-v1',
  version: '1.0.0',
  name: 'Strict Local-Only Isolation',
  description:
    'Disallows all outbound computation traffic even when minimized. Only LOCAL_ONLY and LOCAL_PREFERRED operations run.',
  maxOutboundSensitivity: 'P0',
  requireExplicitConsentForRemote: true,
  preferLocalExecution: true,
  blockUnknownFieldsOutbound: true,
  allowCachedReferenceOffline: false,
  maxCachedReferenceAgeMinutes: 60,
};

export const POLICY_CATALOG: readonly PolicyRule[] = [
  DEFAULT_PRIVACY_POLICY,
  STRICT_LOCAL_ONLY_POLICY,
];

export const DEFAULT_CONSENT_PREFERENCES: ConsentPreferences = {
  allowMinimizedRemoteRecommendations: true,
  allowHybridReferenceLookup: true,
  allowSanitizedActivityLogging: false,
  allowOfflinePublicCache: true,
  consentVersion: '1.0.0',
  updatedAt: '2026-12-04T00:00:00.000Z',
};
