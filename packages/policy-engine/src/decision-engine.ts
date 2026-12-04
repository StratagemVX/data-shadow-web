import {
  SENSITIVITY_RANK,
  type ConsentPreferences,
  type DecisionRecord,
  type FieldClassification,
  type OperationDefinition,
  type PolicyRule,
  type SensitivityLevel,
  type SyntheticProfile,
  type TransformationRecord,
} from '@datashadow/contracts';
import {
  cityToBroadRegion,
  createTransformationSummary,
  dobToAgeBand,
  dobToEligibility,
  numericToBracket,
} from '@datashadow/privacy-engine';

export interface DecisionInput {
  operation: OperationDefinition;
  profile: SyntheticProfile;
  classifications: FieldClassification[];
  policy: PolicyRule;
  consent: ConsentPreferences;
  connectivity: 'online' | 'offline';
  hasValidCachedReference?: boolean;
  nowIso?: string;
}

function highestSensitivity(classifications: FieldClassification[], requiredInputs: string[]): SensitivityLevel {
  let maxRank = 0;
  let maxLevel: SensitivityLevel = 'P0';
  for (const c of classifications) {
    if (requiredInputs.length === 0 || requiredInputs.includes(c.fieldName)) {
      const rank = SENSITIVITY_RANK[c.sensitivity];
      if (rank > maxRank) {
        maxRank = rank;
        maxLevel = c.sensitivity;
      }
    }
  }
  return maxLevel;
}

function buildTransformationsForOperation(
  operation: OperationDefinition,
  profile: SyntheticProfile
): TransformationRecord[] {
  const records: TransformationRecord[] = [];
  if (operation.id === 'local-eligibility') {
    const elig = dobToEligibility(profile.dateOfBirth, 18);
    records.push(
      createTransformationSummary(
        'dob_to_eligibility',
        ['dateOfBirth'],
        'eligibilityResult',
        'Converts exact birth date into a boolean threshold result inside the browser.',
        '****-**-**',
        elig.eligible ? 'Eligible (>= 18)' : 'Ineligible (< 18)'
      )
    );
  }
  if (operation.id === 'resource-recommendations') {
    const band = dobToAgeBand(profile.dateOfBirth);
    const region = cityToBroadRegion(profile.city, profile.broadRegion);
    records.push(
      createTransformationSummary(
        'age_to_band',
        ['dateOfBirth'],
        'ageBand',
        'Generalizes exact date of birth to a coarse multi-year age band.',
        '****-**-**',
        band
      ),
      createTransformationSummary(
        'city_to_broad_region',
        ['city', 'exactAddress'],
        'broadRegion',
        'Replaces street address and city with a macro-geographic region.',
        `${profile.city} (street omitted)`,
        region
      ),
      createTransformationSummary(
        'strip_direct_identifiers',
        ['fullName', 'email', 'phone', 'syntheticNationalId', 'monthlyIncome', 'monthlySavings'],
        '(omitted)',
        'Strips direct identifiers, credentials, and financial figures prior to serialization.',
        '6 sensitive fields',
        '0 fields sent'
      )
    );
  }
  if (operation.id === 'hybrid-estimate') {
    const region = cityToBroadRegion(profile.city, profile.broadRegion);
    records.push(
      createTransformationSummary(
        'local_aggregation',
        ['monthlyIncome', 'monthlySavings'],
        '(retained locally)',
        'Keeps exact income and savings inside the browser Web Worker for local ratio calculation.',
        `Bracket ${numericToBracket(profile.monthlyIncome)}`,
        'Retained in browser memory'
      ),
      createTransformationSummary(
        'city_to_broad_region',
        ['city', 'exactAddress'],
        'broadRegion',
        'Sends only the macro-region required to retrieve public benchmark multipliers.',
        `${profile.city} (street omitted)`,
        region
      )
    );
  }
  return records;
}

export function evaluateExecutionDecision(input: DecisionInput): DecisionRecord {
  const {
    operation,
    profile,
    classifications,
    policy,
    consent,
    connectivity,
    hasValidCachedReference = false,
    nowIso = new Date().toISOString(),
  } = input;

  const highestInput = highestSensitivity(classifications, operation.requiredInputs);
  const transformations = buildTransformationsForOperation(operation, profile);
  const allFields = classifications.map((c) => c.fieldName);
  const approvedOutboundFields =
    operation.operationClass === 'LOCAL_ONLY' ||
    operation.operationClass === 'LOCAL_PREFERRED' ||
    operation.operationClass === 'BLOCKED'
      ? []
      : [...operation.outboundFieldAllowlist];
  const blockedFields = allFields.filter((f) => !approvedOutboundFields.includes(f));

  // Priority 1: Reject forbidden operations and P4 transmission attempts
  if (operation.operationClass === 'BLOCKED') {
    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'BLOCKED',
      decisionReason:
        'Operation requests raw P2-P4 fields and violates the privacy policy. Execution is blocked.',
      appliedPolicyRule: `${policy.id}:reject-forbidden-operation`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields: [],
      blockedFields: allFields,
      transformations: [],
      connectivityStatus: connectivity,
      consentGranted: false,
      timestamp: nowIso,
    };
  }

  // Priority 2: Prefer local execution whenever functionality can be maintained
  if (
    operation.operationClass === 'LOCAL_ONLY' ||
    (operation.operationClass === 'LOCAL_PREFERRED' && policy.preferLocalExecution && operation.localExecutionSupported)
  ) {
    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'LOCAL',
      decisionReason:
        'All required inputs can be processed deterministically in the browser Web Worker with zero outbound payload.',
      appliedPolicyRule: `${policy.id}:prefer-local-execution`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields: [],
      blockedFields: allFields,
      transformations,
      connectivityStatus: connectivity,
      consentGranted: true,
      timestamp: nowIso,
    };
  }

  // Priority 3: Check policy max outbound exposure & allowlist availability
  if (SENSITIVITY_RANK[policy.maxOutboundSensitivity] < 1 && operation.remoteExecutionSupported) {
    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'BLOCKED',
      decisionReason: `Active policy "${policy.name}" caps outbound sensitivity at ${policy.maxOutboundSensitivity}; remote lookup requires P1 derived inputs.`,
      appliedPolicyRule: `${policy.id}:max-outbound-sensitivity-cap`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields: [],
      blockedFields: allFields,
      transformations,
      connectivityStatus: connectivity,
      consentGranted: false,
      timestamp: nowIso,
    };
  }

  if (approvedOutboundFields.length === 0 && operation.requiresConnectivity) {
    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'BLOCKED',
      decisionReason: 'Remote operation lacks an explicit outbound allowlist; transmission refused.',
      appliedPolicyRule: `${policy.id}:require-outbound-allowlist`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields: [],
      blockedFields: allFields,
      transformations,
      connectivityStatus: connectivity,
      consentGranted: false,
      timestamp: nowIso,
    };
  }

  // Check if any field explicitly allowed outbound has been manually overridden above policy cap
  const disallowedOutbound = classifications.filter(
    (c) =>
      approvedOutboundFields.includes(c.fieldName) &&
      SENSITIVITY_RANK[c.sensitivity] > SENSITIVITY_RANK[policy.maxOutboundSensitivity]
  );
  if (disallowedOutbound.length > 0) {
    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'BLOCKED',
      decisionReason: `Outbound field(s) [${disallowedOutbound.map((d) => d.fieldName).join(', ')}] exceed max outbound sensitivity (${policy.maxOutboundSensitivity}).`,
      appliedPolicyRule: `${policy.id}:field-sensitivity-exceeded`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields: [],
      blockedFields: allFields,
      transformations,
      connectivityStatus: connectivity,
      consentGranted: false,
      timestamp: nowIso,
    };
  }

  // Priority 4: Verify explicit user consent for remote operations
  const consentGranted =
    operation.id === 'resource-recommendations'
      ? consent.allowMinimizedRemoteRecommendations
      : operation.id === 'hybrid-estimate'
      ? consent.allowHybridReferenceLookup
      : false;

  if (policy.requireExplicitConsentForRemote && !consentGranted) {
    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'BLOCKED',
      decisionReason:
        'Explicit user consent is disabled for this remote operation. Enable consent or choose a local operation.',
      appliedPolicyRule: `${policy.id}:require-explicit-consent`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields: [],
      blockedFields: allFields,
      transformations,
      connectivityStatus: connectivity,
      consentGranted: false,
      timestamp: nowIso,
    };
  }

  // Priority 6: Offline fallback / safe deferral
  if (connectivity === 'offline') {
    if (
      operation.operationClass === 'HYBRID' &&
      policy.allowCachedReferenceOffline &&
      consent.allowOfflinePublicCache &&
      hasValidCachedReference
    ) {
      return {
        operationId: operation.id,
        operationClass: operation.operationClass,
        selectedMode: 'HYBRID',
        decisionReason:
          'Device is offline. Private calculation executes locally and uses cached public reference coefficients with displayed timestamp.',
        appliedPolicyRule: `${policy.id}:offline-cached-reference`,
        policyVersion: policy.version,
        highestInputSensitivity: highestInput,
        approvedOutboundFields: [],
        blockedFields: allFields,
        transformations,
        connectivityStatus: connectivity,
        consentGranted: true,
        timestamp: nowIso,
      };
    }

    return {
      operationId: operation.id,
      operationClass: operation.operationClass,
      selectedMode: 'DEFERRED_OFFLINE',
      decisionReason:
        'Network connectivity is unavailable. Operation requires remote catalog/reference data and is safely deferred without storing raw profile data.',
      appliedPolicyRule: `${policy.id}:offline-safe-deferral`,
      policyVersion: policy.version,
      highestInputSensitivity: highestInput,
      approvedOutboundFields,
      blockedFields,
      transformations,
      connectivityStatus: connectivity,
      consentGranted,
      timestamp: nowIso,
    };
  }

  // Priority 3: Approved minimized remote or hybrid execution
  const selectedMode = operation.operationClass === 'HYBRID' ? 'HYBRID' : 'MINIMIZED_REMOTE';
  return {
    operationId: operation.id,
    operationClass: operation.operationClass,
    selectedMode,
    decisionReason:
      selectedMode === 'HYBRID'
        ? 'Private numeric figures stay in the browser while only macro-region and category identifiers request public coefficients.'
        : 'Direct identifiers are stripped locally; only coarse age band, macro-region, and topic categories are sent to the server.',
    appliedPolicyRule: `${policy.id}:${selectedMode.toLowerCase()}`,
    policyVersion: policy.version,
    highestInputSensitivity: highestInput,
    approvedOutboundFields,
    blockedFields,
    transformations,
    connectivityStatus: connectivity,
    consentGranted: true,
    timestamp: nowIso,
  };
}
