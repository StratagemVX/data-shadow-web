import { z } from 'zod';

// ---------------------------------------------------------------------------
// Sensitivity Levels (P0 - P4)
// ---------------------------------------------------------------------------

export const SensitivityLevelSchema = z.enum(['P0', 'P1', 'P2', 'P3', 'P4']);
export type SensitivityLevel = z.infer<typeof SensitivityLevelSchema>;

export const SENSITIVITY_RANK: Record<SensitivityLevel, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
};

export interface SensitivityMetadata {
  level: SensitivityLevel;
  label: string;
  description: string;
  defaultExecutionLocation: 'LOCAL_OR_REMOTE' | 'LOCAL_PREFERRED' | 'LOCAL_ONLY' | 'NEVER_TRANSMIT';
  defaultTransmissionEligibility: 'ALLOWED' | 'MINIMIZED_ONLY' | 'PROHIBITED';
  retentionPolicy: string;
}

export const SENSITIVITY_CATALOG: Record<SensitivityLevel, SensitivityMetadata> = {
  P0: {
    level: 'P0',
    label: 'Public information',
    description: 'Non-identifying public categories, reference codes, or catalog topics.',
    defaultExecutionLocation: 'LOCAL_OR_REMOTE',
    defaultTransmissionEligibility: 'ALLOWED',
    retentionPolicy: 'Session memory; safe for public catalog queries',
  },
  P1: {
    level: 'P1',
    label: 'Low-sensitivity / derived',
    description: 'General preferences, broad macro-regions, or coarse age bands.',
    defaultExecutionLocation: 'LOCAL_PREFERRED',
    defaultTransmissionEligibility: 'ALLOWED',
    retentionPolicy: 'Session memory; optional explicit consent persistence',
  },
  P2: {
    level: 'P2',
    label: 'Personal identifying information',
    description: 'Direct identifiers such as full name, email address, or phone number.',
    defaultExecutionLocation: 'LOCAL_ONLY',
    defaultTransmissionEligibility: 'PROHIBITED',
    retentionPolicy: 'Ephemeral browser memory only; strip before outbound calls',
  },
  P3: {
    level: 'P3',
    label: 'Highly sensitive information',
    description: 'Exact date of birth, exact residential address, private financial figures, or unknown unvetted fields.',
    defaultExecutionLocation: 'LOCAL_ONLY',
    defaultTransmissionEligibility: 'MINIMIZED_ONLY',
    retentionPolicy: 'Ephemeral browser memory only; transmit only approved derived outputs',
  },
  P4: {
    level: 'P4',
    label: 'Restricted secrets & credentials',
    description: 'Government identification numbers, passwords, API keys, and access tokens.',
    defaultExecutionLocation: 'LOCAL_ONLY',
    defaultTransmissionEligibility: 'PROHIBITED',
    retentionPolicy: 'Never persist or transmit via computation APIs',
  },
};

// ---------------------------------------------------------------------------
// Computation Classification & Execution Modes
// ---------------------------------------------------------------------------

export const OperationClassSchema = z.enum([
  'LOCAL_ONLY',
  'LOCAL_PREFERRED',
  'REMOTE_REQUIRED',
  'HYBRID',
  'BLOCKED',
]);
export type OperationClass = z.infer<typeof OperationClassSchema>;

export const ExecutionModeSchema = z.enum([
  'LOCAL',
  'MINIMIZED_REMOTE',
  'HYBRID',
  'DEFERRED_OFFLINE',
  'BLOCKED',
]);
export type ExecutionMode = z.infer<typeof ExecutionModeSchema>;

export const TransformationIdSchema = z.enum([
  'dob_to_eligibility',
  'age_to_band',
  'city_to_broad_region',
  'numeric_to_bracket',
  'strip_direct_identifiers',
  'allowlist_projection',
  'opaque_ephemeral_nonce',
  'local_aggregation',
]);
export type TransformationId = z.infer<typeof TransformationIdSchema>;

export interface FieldClassification {
  fieldName: string;
  label: string;
  maskedPreview: string;
  sensitivity: SensitivityLevel;
  inferredSensitivity: SensitivityLevel;
  overridden: boolean;
  ambiguous: boolean;
  ambiguityNote?: string;
  reason: string;
  permittedExecutionLocation: string;
  allowedTransformations: TransformationId[];
  transmissionEligibility: 'ALLOWED' | 'MINIMIZED_ONLY' | 'PROHIBITED';
  retentionPolicy: string;
  utf8Bytes: number;
}

export interface TransformationRecord {
  id: TransformationId;
  sourceFields: string[];
  outputField: string;
  description: string;
  beforePreview: string;
  afterPreview: string;
}

// ---------------------------------------------------------------------------
// Policy & Consent Contracts
// ---------------------------------------------------------------------------

export const PolicyRuleSchema = z.object({
  id: z.string(),
  version: z.string(),
  name: z.string(),
  description: z.string(),
  maxOutboundSensitivity: SensitivityLevelSchema,
  requireExplicitConsentForRemote: z.boolean(),
  preferLocalExecution: z.boolean(),
  blockUnknownFieldsOutbound: z.boolean(),
  allowCachedReferenceOffline: z.boolean(),
  maxCachedReferenceAgeMinutes: z.number().int().positive(),
});
export type PolicyRule = z.infer<typeof PolicyRuleSchema>;

export const ConsentPreferencesSchema = z.object({
  allowMinimizedRemoteRecommendations: z.boolean(),
  allowHybridReferenceLookup: z.boolean(),
  allowSanitizedActivityLogging: z.boolean(),
  allowOfflinePublicCache: z.boolean(),
  consentVersion: z.string(),
  updatedAt: z.string(),
});
export type ConsentPreferences = z.infer<typeof ConsentPreferencesSchema>;

export interface DecisionRecord {
  operationId: string;
  operationClass: OperationClass;
  selectedMode: ExecutionMode;
  decisionReason: string;
  appliedPolicyRule: string;
  policyVersion: string;
  highestInputSensitivity: SensitivityLevel;
  approvedOutboundFields: string[];
  blockedFields: string[];
  transformations: TransformationRecord[];
  connectivityStatus: 'online' | 'offline';
  consentGranted: boolean;
  timestamp: string;
}

// ---------------------------------------------------------------------------
// Operation Registry Definition
// ---------------------------------------------------------------------------

export interface OperationDefinition {
  id: string;
  name: string;
  scenarioLabel: string;
  description: string;
  operationClass: OperationClass;
  requiredInputs: string[];
  allowedSensitivityLevels: SensitivityLevel[];
  approvedTransformations: TransformationId[];
  localExecutionSupported: boolean;
  remoteExecutionSupported: boolean;
  requiresConnectivity: boolean;
  offlineBehavior: string;
  outboundFieldAllowlist: string[];
  outboundSchemaName: string;
  responseSchemaName: string;
  policyVersion: string;
}

// ---------------------------------------------------------------------------
// API Request & Response Strict Schemas (.strict() rejects unexpected fields)
// ---------------------------------------------------------------------------

export const BroadRegionSchema = z.enum([
  'North America',
  'Europe',
  'Asia-Pacific',
  'Latin America',
  'Middle East & Africa',
]);
export type BroadRegion = z.infer<typeof BroadRegionSchema>;

export const AgeBandSchema = z.enum([
  '18-24',
  '25-34',
  '35-49',
  '50-64',
  '65+',
]);
export type AgeBand = z.infer<typeof AgeBandSchema>;

export const InterestCategorySchema = z.enum([
  'privacy-tools',
  'financial-literacy',
  'local-healthcare',
  'developer-security',
  'digital-rights',
  'offline-resilience',
]);
export type InterestCategory = z.infer<typeof InterestCategorySchema>;

export const ReferenceCategorySchema = z.enum([
  'privacy-budget-standard',
  'emergency-reserve-baseline',
  'household-energy-benchmark',
]);
export type ReferenceCategory = z.infer<typeof ReferenceCategorySchema>;

export const RecommendationsRequestSchema = z
  .object({
    operationId: z.literal('resource-recommendations'),
    policyVersion: z.string().min(1).max(32),
    ageBand: AgeBandSchema,
    broadRegion: BroadRegionSchema,
    interests: z.array(InterestCategorySchema).min(1).max(4),
    consentGranted: z.literal(true),
  })
  .strict();
export type RecommendationsRequest = z.infer<typeof RecommendationsRequestSchema>;

export const PublicResourceItemSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    category: InterestCategorySchema,
    broadRegion: BroadRegionSchema.or(z.literal('Global')),
    ageBands: z.array(AgeBandSchema),
    summary: z.string(),
    resourceUrl: z.string(),
    updatedAt: z.string(),
  })
  .strict();
export type PublicResourceItem = z.infer<typeof PublicResourceItemSchema>;

export const RecommendationsResponseSchema = z
  .object({
    operationId: z.literal('resource-recommendations'),
    policyVersion: z.string(),
    resources: z.array(PublicResourceItemSchema),
    serverReceivedFields: z.array(z.string()),
    computedAt: z.string(),
  })
  .strict();
export type RecommendationsResponse = z.infer<typeof RecommendationsResponseSchema>;

export const ReferenceValuesRequestSchema = z
  .object({
    operationId: z.literal('hybrid-estimate'),
    policyVersion: z.string().min(1).max(32),
    referenceCategory: ReferenceCategorySchema,
    broadRegion: BroadRegionSchema,
    consentGranted: z.literal(true),
  })
  .strict();
export type ReferenceValuesRequest = z.infer<typeof ReferenceValuesRequestSchema>;

export const ReferenceCoefficientSchema = z
  .object({
    category: ReferenceCategorySchema,
    broadRegion: BroadRegionSchema,
    baselineMultiplier: z.number(),
    regionalIndex: z.number(),
    recommendedRatio: z.number(),
    unitLabel: z.string(),
    formulaNote: z.string(),
    sourceVersion: z.string(),
    updatedAt: z.string(),
  })
  .strict();
export type ReferenceCoefficient = z.infer<typeof ReferenceCoefficientSchema>;

export const ReferenceValuesResponseSchema = z
  .object({
    operationId: z.literal('hybrid-estimate'),
    policyVersion: z.string(),
    coefficient: ReferenceCoefficientSchema,
    serverReceivedFields: z.array(z.string()),
    computedAt: z.string(),
  })
  .strict();
export type ReferenceValuesResponse = z.infer<typeof ReferenceValuesResponseSchema>;

// ---------------------------------------------------------------------------
// Authentication & Account Settings Contracts
// ---------------------------------------------------------------------------

export const AuthCredentialsSchema = z
  .object({
    username: z
      .string()
      .min(3)
      .max(48)
      .regex(/^[a-zA-Z0-9._-]+$/, 'Username may contain letters, numbers, dots, underscores, or hyphens only'),
    password: z.string().min(8).max(128),
  })
  .strict();
export type AuthCredentials = z.infer<typeof AuthCredentialsSchema>;

export const UpdateAccountSettingsSchema = z
  .object({
    allowMinimizedRemoteRecommendations: z.boolean().optional(),
    allowHybridReferenceLookup: z.boolean().optional(),
    allowSanitizedActivityLogging: z.boolean().optional(),
    allowOfflinePublicCache: z.boolean().optional(),
  })
  .strict();
export type UpdateAccountSettingsRequest = z.infer<typeof UpdateAccountSettingsSchema>;

// ---------------------------------------------------------------------------
// Privacy Receipt & Network Inspector Contracts
// ---------------------------------------------------------------------------

export interface NetworkInspectorEntry {
  id: string;
  timestamp: string;
  method: 'LOCAL_WORKER' | 'GET' | 'POST' | 'BLOCKED' | 'DEFERRED';
  route: string;
  operationId: string;
  status: number | 'LOCAL_OK' | 'BLOCKED' | 'OFFLINE_DEFERRED';
  requestBody: Record<string, unknown> | null;
  approvedFields: string[];
  removedFields: string[];
  baselineUtf8Bytes: number;
  requestUtf8Bytes: number;
  responseUtf8Bytes: number;
  durationMs: number;
  policyId: string;
  transformationSummary: string;
}

export interface PrivacyReceipt {
  receiptVersion: '1.0';
  receiptId: string;
  generatedAt: string;
  operationId: string;
  operationName: string;
  executionMode: ExecutionMode;
  policyVersion: string;
  appliedPolicyRule: string;
  approvedOutboundFields: string[];
  blockedOrRetainedFields: string[];
  transformationsApplied: string[];
  metrics: {
    baselineProfileBytesUtf8: number;
    transmittedPayloadBytesUtf8: number;
    dataReductionPercent: number;
    fieldsOmittedCount: number;
    sensitiveFieldsRetainedLocally: number;
  };
  minimizedPayloadSha256: string;
  disclosures: string[];
}

// ---------------------------------------------------------------------------
// Timeline & Execution Result Contracts
// ---------------------------------------------------------------------------

export interface TimelineStep {
  step: number;
  stage:
    | 'INPUT'
    | 'CLASSIFY'
    | 'POLICY'
    | 'DECISION'
    | 'MINIMIZE'
    | 'TRANSMIT'
    | 'RECONSTRUCT'
    | 'BLOCKED'
    | 'OFFLINE';
  boundary: 'DEVICE' | 'NETWORK' | 'SERVER';
  label: string;
  detail: string;
  timestampMs: number;
}

export interface SyntheticProfile {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  exactAddress: string;
  city: string;
  broadRegion: BroadRegion;
  monthlyIncome: number;
  monthlySavings: number;
  interests: InterestCategory[];
  referenceCategory: ReferenceCategory;
  syntheticNationalId: string;
  customNote: string;
}
