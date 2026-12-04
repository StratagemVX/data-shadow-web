import type {
  ConsentPreferences,
  DecisionRecord,
  FieldClassification,
  NetworkInspectorEntry,
  OperationDefinition,
  PolicyRule,
  PrivacyReceipt,
  RecommendationsResponse,
  ReferenceValuesResponse,
  SyntheticProfile,
  TimelineStep,
} from '@datashadow/contracts';
import {
  calculateDataReductionPercent,
  cityToBroadRegion,
  measureUtf8Bytes,
  sha256Hex,
} from '@datashadow/privacy-engine';
import { evaluateExecutionDecision } from '@datashadow/policy-engine';
import {
  buildMinimizedRecommendationsPayload,
  buildMinimizedReferencePayload,
  reconstructHybridEstimate,
  reconstructRecommendations,
} from '@datashadow/computation-engine';
import {
  runEligibilityWorker,
  runHybridLocalPartWorker,
  runSavingsWorker,
} from '../workers/workerClient.js';
import type {
  CachedReferenceState,
  ExecutionOutcome,
  SanitizedExecutionRecord,
} from '../state/PrivacyContext.js';

export interface RunOperationInput {
  operation: OperationDefinition;
  profile: SyntheticProfile;
  classifications: FieldClassification[];
  baselineBytes: number;
  policy: PolicyRule;
  consent: ConsentPreferences;
  effectiveOnline: boolean;
  cachedReference: CachedReferenceState | null;
}

export interface RunOperationResult {
  decision: DecisionRecord;
  outcome: ExecutionOutcome;
  networkEntry: NetworkInspectorEntry;
  receipt: PrivacyReceipt;
  timeline: TimelineStep[];
  record: SanitizedExecutionRecord;
}

export async function executeOperationPipeline(
  input: RunOperationInput
): Promise<RunOperationResult> {
  const startedAt = performance.now();
  const {
    operation,
    profile,
    classifications,
    baselineBytes,
    policy,
    consent,
    effectiveOnline,
    cachedReference,
  } = input;

  const region = cityToBroadRegion(profile.city, profile.broadRegion);
  const cachedCoeff = cachedReference?.coefficients.find(
    (c) => c.category === profile.referenceCategory && c.broadRegion === region
  );
  const cacheAgeMinutes = cachedReference
    ? (Date.now() - new Date(cachedReference.cachedAt).getTime()) / 60000
    : Infinity;
  const hasValidCachedReference =
    Boolean(cachedCoeff) && cacheAgeMinutes <= policy.maxCachedReferenceAgeMinutes;

  const decision = evaluateExecutionDecision({
    operation,
    profile,
    classifications,
    policy,
    consent,
    connectivity: effectiveOnline ? 'online' : 'offline',
    hasValidCachedReference,
  });

  const timeline: TimelineStep[] = [
    {
      step: 1,
      stage: 'INPUT',
      boundary: 'DEVICE',
      label: 'Profile held in browser memory',
      detail: `${classifications.length} fields (${baselineBytes} B UTF-8 hypothetical full payload).`,
      timestampMs: 0,
    },
    {
      step: 2,
      stage: 'CLASSIFY',
      boundary: 'DEVICE',
      label: 'Deterministic field classification',
      detail: `Highest required sensitivity: ${decision.highestInputSensitivity}.`,
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    },
    {
      step: 3,
      stage: 'POLICY',
      boundary: 'DEVICE',
      label: `Policy evaluated (${policy.id})`,
      detail: `Applied rule: ${decision.appliedPolicyRule}.`,
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    },
    {
      step: 4,
      stage: 'DECISION',
      boundary: 'DEVICE',
      label: `Selected mode: ${decision.selectedMode}`,
      detail: decision.decisionReason,
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    },
  ];

  let outcome: ExecutionOutcome;
  let requestBody: Record<string, unknown> | null = null;
  let requestBytes = 0;
  let responseBytes = 0;
  let route = 'local://web-worker';
  let method: NetworkInspectorEntry['method'] = 'LOCAL_WORKER';
  let status: NetworkInspectorEntry['status'] = 'LOCAL_OK';
  let resultSummary = '';

  if (decision.selectedMode === 'BLOCKED') {
    timeline.push({
      step: 5,
      stage: 'BLOCKED',
      boundary: 'DEVICE',
      label: 'Execution blocked before egress',
      detail: decision.decisionReason,
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    });
    method = 'BLOCKED';
    status = 'BLOCKED';
    route = 'blocked://policy-guard';
    outcome = { kind: 'blocked', message: decision.decisionReason, operationId: operation.id };
    resultSummary = `Blocked: ${decision.decisionReason}`;
  } else if (decision.selectedMode === 'DEFERRED_OFFLINE') {
    timeline.push({
      step: 5,
      stage: 'OFFLINE',
      boundary: 'DEVICE',
      label: 'Deferred while offline',
      detail: 'No raw profile persisted in offline queue; awaiting connectivity and consent check.',
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    });
    method = 'DEFERRED';
    status = 'OFFLINE_DEFERRED';
    route = 'offline://deferred';
    outcome = {
      kind: 'deferred-offline',
      message: decision.decisionReason,
      operationId: operation.id,
    };
    resultSummary = 'Deferred safely offline (0 B transmitted)';
  } else if (decision.selectedMode === 'LOCAL') {
    if (operation.id === 'local-eligibility') {
      const output = await runEligibilityWorker(profile);
      outcome = { kind: 'local-eligibility', output };
      resultSummary = output.summary;
    } else {
      const output = await runSavingsWorker(profile);
      outcome = { kind: 'local-savings', output };
      resultSummary = output.summary;
    }
    timeline.push({
      step: 5,
      stage: 'RECONSTRUCT',
      boundary: 'DEVICE',
      label: 'Web Worker finished on device',
      detail: resultSummary,
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    });
  } else if (operation.id === 'resource-recommendations') {
    const minimized = buildMinimizedRecommendationsPayload(profile, policy.version);
    requestBody = minimized as unknown as Record<string, unknown>;
    requestBytes = measureUtf8Bytes(minimized);
    route = '/api/v1/compute/recommendations';
    method = 'POST';

    timeline.push({
      step: 5,
      stage: 'MINIMIZE',
      boundary: 'DEVICE',
      label: 'Allowlist minimization complete',
      detail: `Reduced ${baselineBytes} B profile to ${requestBytes} B (${decision.approvedOutboundFields.join(', ')}).`,
      timestampMs: Number((performance.now() - startedAt).toFixed(1)),
    });

    try {
      const res = await fetch(route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(minimized),
      });
      status = res.status;
      if (!res.ok) {
        const errPayload = (await res.json().catch(() => ({}))) as { message?: string };
        outcome = {
          kind: 'error',
          operationId: operation.id,
          message: errPayload.message || `Server returned HTTP ${res.status}.`,
        };
        resultSummary = outcome.message;
      } else {
        const data = (await res.json()) as RecommendationsResponse;
        responseBytes = measureUtf8Bytes(data);
        timeline.push({
          step: 6,
          stage: 'TRANSMIT',
          boundary: 'SERVER',
          label: `Server returned ${data.resources.length} public resources`,
          detail: `Server received only: [${data.serverReceivedFields.join(', ')}].`,
          timestampMs: Number((performance.now() - startedAt).toFixed(1)),
        });
        const reconstructed = reconstructRecommendations(
          profile,
          data.resources,
          data.serverReceivedFields
        );
        timeline.push({
          step: 7,
          stage: 'RECONSTRUCT',
          boundary: 'DEVICE',
          label: 'Personalized locally on device',
          detail: reconstructed.personalizedGreeting,
          timestampMs: Number((performance.now() - startedAt).toFixed(1)),
        });
        outcome = { kind: 'recommendations', output: reconstructed };
        resultSummary = reconstructed.personalizedGreeting;
      }
    } catch {
      status = 'OFFLINE_DEFERRED';
      method = 'DEFERRED';
      requestBody = null;
      requestBytes = 0;
      outcome = {
        kind: 'deferred-offline',
        operationId: operation.id,
        message: 'Network request failed; remote recommendation lookup safely deferred.',
      };
      resultSummary = 'Deferred on network failure';
    }
  } else {
    // Hybrid estimate
    const localPart = await runHybridLocalPartWorker(profile);

    if (!effectiveOnline && hasValidCachedReference && cachedCoeff) {
      const reconstructed = reconstructHybridEstimate(profile, localPart, cachedCoeff, true);
      outcome = { kind: 'hybrid-estimate', output: reconstructed };
      route = 'cache://public-reference-catalog';
      method = 'LOCAL_WORKER';
      status = 'LOCAL_OK';
      resultSummary = `Hybrid reconstructed offline using cached reference from ${cachedReference?.cachedAt}`;
      timeline.push({
        step: 5,
        stage: 'RECONSTRUCT',
        boundary: 'DEVICE',
        label: 'Reconstructed offline with cached public coefficients',
        detail: `Private income/savings remained in browser; used cached reference (${cachedReference?.cachedAt}).`,
        timestampMs: Number((performance.now() - startedAt).toFixed(1)),
      });
    } else {
      const minimized = buildMinimizedReferencePayload(profile, policy.version);
      requestBody = minimized as unknown as Record<string, unknown>;
      requestBytes = measureUtf8Bytes(minimized);
      route = '/api/v1/compute/reference-values';
      method = 'POST';

      timeline.push({
        step: 5,
        stage: 'MINIMIZE',
        boundary: 'DEVICE',
        label: 'Private numbers retained locally; category allowlisted',
        detail: `Sending ${requestBytes} B (${decision.approvedOutboundFields.join(', ')}); income & savings stay local.`,
        timestampMs: Number((performance.now() - startedAt).toFixed(1)),
      });

      try {
        const res = await fetch(route, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(minimized),
        });
        status = res.status;
        if (!res.ok) {
          const errPayload = (await res.json().catch(() => ({}))) as { message?: string };
          outcome = {
            kind: 'error',
            operationId: operation.id,
            message: errPayload.message || `Server returned HTTP ${res.status}.`,
          };
          resultSummary = outcome.message;
        } else {
          const data = (await res.json()) as ReferenceValuesResponse;
          responseBytes = measureUtf8Bytes(data);
          timeline.push({
            step: 6,
            stage: 'TRANSMIT',
            boundary: 'SERVER',
            label: 'Server returned regional benchmark coefficients',
            detail: `Multiplier ${data.coefficient.baselineMultiplier}, regional index ${data.coefficient.regionalIndex}.`,
            timestampMs: Number((performance.now() - startedAt).toFixed(1)),
          });
          const reconstructed = reconstructHybridEstimate(
            profile,
            localPart,
            data.coefficient,
            false
          );
          timeline.push({
            step: 7,
            stage: 'RECONSTRUCT',
            boundary: 'DEVICE',
            label: 'Browser combined local numbers + public coefficients',
            detail: `Target reserve ${reconstructed.targetReserveAmount} ${reconstructed.unitLabel}.`,
            timestampMs: Number((performance.now() - startedAt).toFixed(1)),
          });
          outcome = { kind: 'hybrid-estimate', output: reconstructed };
          resultSummary = `Hybrid estimate: ${reconstructed.targetReserveAmount} ${reconstructed.unitLabel} target reserve`;
        }
      } catch {
        status = 'OFFLINE_DEFERRED';
        method = 'DEFERRED';
        requestBody = null;
        requestBytes = 0;
        outcome = {
          kind: 'deferred-offline',
          operationId: operation.id,
          message: 'Network request failed; hybrid remote lookup deferred.',
        };
        resultSummary = 'Deferred on network failure';
      }
    }
  }

  const durationMs = Number((performance.now() - startedAt).toFixed(2));
  const reductionPercent = calculateDataReductionPercent(baselineBytes, requestBytes);
  const sensitiveRetainedCount = classifications.filter(
    (c) =>
      (c.sensitivity === 'P2' || c.sensitivity === 'P3' || c.sensitivity === 'P4') &&
      !decision.approvedOutboundFields.includes(c.fieldName)
  ).length;

  const transformationSummary =
    decision.transformations.length > 0
      ? decision.transformations.map((t) => `${t.id}(${t.sourceFields.join('+')}->${t.outputField})`).join('; ')
      : 'No outbound transformation required';

  const networkEntry: NetworkInspectorEntry = {
    id: `net-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    method,
    route,
    operationId: operation.id,
    status,
    requestBody,
    approvedFields: decision.approvedOutboundFields,
    removedFields: decision.blockedFields,
    baselineUtf8Bytes: baselineBytes,
    requestUtf8Bytes: requestBytes,
    responseUtf8Bytes: responseBytes,
    durationMs,
    policyId: policy.id,
    transformationSummary,
  };

  const payloadHash = await sha256Hex(requestBody ?? { localOnly: true, operationId: operation.id });

  const receipt: PrivacyReceipt = {
    receiptVersion: '1.0',
    receiptId: `rcpt-${Date.now().toString(36)}`,
    generatedAt: new Date().toISOString(),
    operationId: operation.id,
    operationName: operation.name,
    executionMode: decision.selectedMode,
    policyVersion: policy.version,
    appliedPolicyRule: decision.appliedPolicyRule,
    approvedOutboundFields: decision.approvedOutboundFields,
    blockedOrRetainedFields: decision.blockedFields,
    transformationsApplied: decision.transformations.map((t) => t.id),
    metrics: {
      baselineProfileBytesUtf8: baselineBytes,
      transmittedPayloadBytesUtf8: requestBytes,
      dataReductionPercent: reductionPercent,
      fieldsOmittedCount: decision.blockedFields.length,
      sensitiveFieldsRetainedLocally: sensitiveRetainedCount,
    },
    minimizedPayloadSha256: payloadHash,
    disclosures: [
      'Raw P2-P4 fields are excluded from this receipt.',
      'The SHA-256 digest checks integrity of the minimized outbound payload only; it is not a cryptographic signature or an independently authenticated audit record.',
      'Data reduction measures UTF-8 payload byte reduction relative to full-profile serialization, not formal anonymity.',
    ],
  };

  const record: SanitizedExecutionRecord = {
    id: receipt.receiptId,
    timestamp: receipt.generatedAt,
    operationId: operation.id,
    operationName: operation.name,
    decision,
    baselineBytes,
    transmittedBytes: requestBytes,
    dataReductionPercent: reductionPercent,
    receipt,
    timeline,
    resultSummary,
  };

  return { decision, outcome, networkEntry, receipt, timeline, record };
}
