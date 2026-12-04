import type {
  RecommendationsRequest,
  ReferenceValuesRequest,
  SyntheticProfile,
} from '@datashadow/contracts';
import {
  cityToBroadRegion,
  computeAgeYears,
  dobToAgeBand,
  dobToEligibility,
} from '@datashadow/privacy-engine';

export interface LocalEligibilityOutput {
  operationId: 'local-eligibility';
  eligible: boolean;
  minimumAgeRequired: number;
  derivedAgeBand: string;
  broadRegion: string;
  summary: string;
  mathematicalExplanation: string;
}

export interface LocalSavingsProjectionOutput {
  operationId: 'local-savings-projection';
  savingsRatePercent: number;
  annualProjectedSavings: number;
  threeMonthTarget: number;
  monthsToThreeMonthBuffer: number;
  summary: string;
  mathematicalExplanation: string;
}

export interface LocalPrivateIntermediate {
  monthlyIncome: number;
  monthlySavings: number;
  actualSavingsRate: number;
  estimatedAnnualSavings: number;
}

export function executeLocalEligibility(profile: SyntheticProfile): LocalEligibilityOutput {
  const elig = dobToEligibility(profile.dateOfBirth, 18);
  const ageYears = computeAgeYears(profile.dateOfBirth);
  const ageBand = dobToAgeBand(profile.dateOfBirth);
  const region = cityToBroadRegion(profile.city, profile.broadRegion);

  return {
    operationId: 'local-eligibility',
    eligible: elig.eligible,
    minimumAgeRequired: elig.minimumAge,
    derivedAgeBand: ageBand,
    broadRegion: region,
    summary: elig.eligible
      ? `Profile qualifies for adult privacy services in ${region} (age band ${ageBand}).`
      : `Profile does not meet minimum age ${elig.minimumAge} (derived locally without transmitting DOB).`,
    mathematicalExplanation:
      ageYears !== null
        ? `Local check: floor((Today_UTC - DOB) / year) = ${ageYears} >= ${elig.minimumAge} -> ${elig.eligible}`
        : 'Local check: invalid DOB format -> false',
  };
}

export function executeLocalSavingsProjection(
  profile: SyntheticProfile
): LocalSavingsProjectionOutput {
  const income = Math.max(0, profile.monthlyIncome);
  const savings = Math.max(0, profile.monthlySavings);
  const savingsRate = income > 0 ? Number(((savings / income) * 100).toFixed(1)) : 0;
  const annualProjectedSavings = Number((savings * 12).toFixed(2));
  const threeMonthTarget = Number((Math.max(0, income - savings) * 3).toFixed(2));
  const monthsToThreeMonthBuffer =
    savings > 0 ? Number((threeMonthTarget / savings).toFixed(1)) : Infinity;

  return {
    operationId: 'local-savings-projection',
    savingsRatePercent: savingsRate,
    annualProjectedSavings,
    threeMonthTarget,
    monthsToThreeMonthBuffer,
    summary: `Local projection: ${savingsRate}% savings rate (${annualProjectedSavings} annual savings).`,
    mathematicalExplanation: `Rate = (${savings} / ${Math.max(income, 1)}) * 100 = ${savingsRate}%; 3-mo target = 3 * (${income} - ${savings}) = ${threeMonthTarget}`,
  };
}

export function computeLocalHybridPart(profile: SyntheticProfile): LocalPrivateIntermediate {
  const income = Math.max(0, profile.monthlyIncome);
  const savings = Math.max(0, profile.monthlySavings);
  const actualSavingsRate = income > 0 ? savings / income : 0;
  return {
    monthlyIncome: income,
    monthlySavings: savings,
    actualSavingsRate,
    estimatedAnnualSavings: Number((savings * 12).toFixed(2)),
  };
}

export function buildMinimizedRecommendationsPayload(
  profile: SyntheticProfile,
  policyVersion: string
): RecommendationsRequest {
  return {
    operationId: 'resource-recommendations',
    policyVersion,
    ageBand: dobToAgeBand(profile.dateOfBirth),
    broadRegion: cityToBroadRegion(profile.city, profile.broadRegion),
    interests: profile.interests.length > 0 ? profile.interests.slice(0, 4) : ['privacy-tools'],
    consentGranted: true,
  };
}

export function buildMinimizedReferencePayload(
  profile: SyntheticProfile,
  policyVersion: string
): ReferenceValuesRequest {
  return {
    operationId: 'hybrid-estimate',
    policyVersion,
    referenceCategory: profile.referenceCategory,
    broadRegion: cityToBroadRegion(profile.city, profile.broadRegion),
    consentGranted: true,
  };
}
