import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONSENT_PREFERENCES,
  DEFAULT_PRIVACY_POLICY,
  STRICT_LOCAL_ONLY_POLICY,
  evaluateExecutionDecision,
} from '@datashadow/policy-engine';
import {
  computeLocalHybridPart,
  executeLocalEligibility,
  executeLocalSavingsProjection,
  getOperationById,
  reconstructHybridEstimate,
  reconstructRecommendations,
} from '@datashadow/computation-engine';
import { classifyProfile, generateSyntheticProfile } from '@datashadow/privacy-engine';

describe('Policy & Automatic Execution Decision Engine', () => {
  const profile = generateSyntheticProfile(0);
  const classifications = classifyProfile(profile as unknown as Record<string, unknown>);

  it('selects LOCAL for LOCAL_ONLY operations regardless of connectivity', () => {
    const op = getOperationById('local-eligibility')!;
    const decision = evaluateExecutionDecision({
      operation: op,
      profile,
      classifications,
      policy: DEFAULT_PRIVACY_POLICY,
      consent: DEFAULT_CONSENT_PREFERENCES,
      connectivity: 'offline',
    });

    expect(decision.selectedMode).toBe('LOCAL');
    expect(decision.approvedOutboundFields).toEqual([]);
  });

  it('blocks BLOCKED operations unconditionally', () => {
    const op = getOperationById('raw-profile-export')!;
    const decision = evaluateExecutionDecision({
      operation: op,
      profile,
      classifications,
      policy: DEFAULT_PRIVACY_POLICY,
      consent: DEFAULT_CONSENT_PREFERENCES,
      connectivity: 'online',
    });

    expect(decision.selectedMode).toBe('BLOCKED');
    expect(decision.approvedOutboundFields).toEqual([]);
  });

  it('blocks remote operations when explicit consent is disabled', () => {
    const op = getOperationById('resource-recommendations')!;
    const decision = evaluateExecutionDecision({
      operation: op,
      profile,
      classifications,
      policy: DEFAULT_PRIVACY_POLICY,
      consent: {
        ...DEFAULT_CONSENT_PREFERENCES,
        allowMinimizedRemoteRecommendations: false,
      },
      connectivity: 'online',
    });

    expect(decision.selectedMode).toBe('BLOCKED');
    expect(decision.appliedPolicyRule).toContain('require-explicit-consent');
  });

  it('enforces strict local-only policy caps', () => {
    const op = getOperationById('resource-recommendations')!;
    const decision = evaluateExecutionDecision({
      operation: op,
      profile,
      classifications,
      policy: STRICT_LOCAL_ONLY_POLICY,
      consent: DEFAULT_CONSENT_PREFERENCES,
      connectivity: 'online',
    });

    expect(decision.selectedMode).toBe('BLOCKED');
  });

  it('defers REMOTE_REQUIRED offline and uses cached reference for HYBRID when valid', () => {
    const recOp = getOperationById('resource-recommendations')!;
    const recDecision = evaluateExecutionDecision({
      operation: recOp,
      profile,
      classifications,
      policy: DEFAULT_PRIVACY_POLICY,
      consent: DEFAULT_CONSENT_PREFERENCES,
      connectivity: 'offline',
    });
    expect(recDecision.selectedMode).toBe('DEFERRED_OFFLINE');

    const hybOp = getOperationById('hybrid-estimate')!;
    const hybDecision = evaluateExecutionDecision({
      operation: hybOp,
      profile,
      classifications,
      policy: DEFAULT_PRIVACY_POLICY,
      consent: DEFAULT_CONSENT_PREFERENCES,
      connectivity: 'offline',
      hasValidCachedReference: true,
    });
    expect(hybDecision.selectedMode).toBe('HYBRID');
    expect(hybDecision.approvedOutboundFields).toEqual([]);
  });
});

describe('Local Computation & Browser Reconstruction', () => {
  const profile = generateSyntheticProfile(0);

  it('executes local eligibility and savings projection deterministically', () => {
    const elig = executeLocalEligibility(profile);
    expect(elig.eligible).toBe(true);
    expect(elig.broadRegion).toBe('North America');

    const proj = executeLocalSavingsProjection(profile);
    expect(proj.savingsRatePercent).toBeGreaterThan(0);
    expect(proj.annualProjectedSavings).toBe(profile.monthlySavings * 12);
  });

  it('reconstructs hybrid estimate mathematically from local numbers and public coefficients', () => {
    const localPart = computeLocalHybridPart(profile);
    const reconstructed = reconstructHybridEstimate(
      profile,
      localPart,
      {
        category: 'emergency-reserve-baseline',
        broadRegion: 'North America',
        baselineMultiplier: 3.5,
        regionalIndex: 1.08,
        recommendedRatio: 0.2,
        unitLabel: 'USD-eq',
        formulaNote: 'test',
        sourceVersion: '2026.1',
        updatedAt: '2026-12-04T00:00:00Z',
      },
      false
    );

    expect(reconstructed.targetReserveAmount).toBe(
      Number((profile.monthlyIncome * 3.5 * 1.08).toFixed(2))
    );
    expect(reconstructed.recommendedMonthlySavings).toBe(
      Number((profile.monthlyIncome * 0.2).toFixed(2))
    );
  });

  it('personalizes public resources locally without sending name or DOB', () => {
    const res = reconstructRecommendations(
      profile,
      [
        {
          id: 'r1',
          title: 'Test Guide',
          category: 'privacy-tools',
          broadRegion: 'North America',
          ageBands: ['25-34'],
          summary: 'Summary',
          resourceUrl: 'https://example.invalid',
          updatedAt: '2026-12-04T00:00:00Z',
        },
      ],
      ['operationId', 'policyVersion', 'ageBand', 'broadRegion', 'interests', 'consentGranted']
    );

    expect(res.personalizedGreeting).toContain('Aarav');
    expect(res.matchedResources[0]?.localMatchNote).toContain('Seattle');
  });
});
