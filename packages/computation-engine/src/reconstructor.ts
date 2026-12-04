import type {
  PublicResourceItem,
  ReferenceCoefficient,
  SyntheticProfile,
} from '@datashadow/contracts';
import { dobToAgeBand } from '@datashadow/privacy-engine';
import type { LocalPrivateIntermediate } from './local-executor.js';

export interface ReconstructedRecommendationResult {
  operationId: 'resource-recommendations';
  personalizedGreeting: string;
  matchedResources: Array<
    PublicResourceItem & {
      localMatchNote: string;
    }
  >;
  serverReceivedFields: string[];
}

export interface ReconstructedHybridEstimateResult {
  operationId: 'hybrid-estimate';
  personalizedFor: string;
  targetReserveAmount: number;
  recommendedMonthlySavings: number;
  monthlySavingsGap: number;
  monthsToTarget: number | null;
  actualSavingsRatePercent: number;
  recommendedRatioPercent: number;
  unitLabel: string;
  mathematicalBreakdown: string;
  coefficientUsed: ReferenceCoefficient;
  usedCachedReference: boolean;
}

export function reconstructRecommendations(
  profile: SyntheticProfile,
  resources: PublicResourceItem[],
  serverReceivedFields: string[]
): ReconstructedRecommendationResult {
  const localBand = dobToAgeBand(profile.dateOfBirth);
  const firstName = profile.fullName.split(' ')[0] || 'User';

  const matchedResources = resources.map((item) => {
    const exactBandMatch = item.ageBands.includes(localBand);
    return {
      ...item,
      localMatchNote: exactBandMatch
        ? `Matched locally for ${profile.city} (${item.broadRegion}) and ${localBand} cohort.`
        : `General match for ${item.category} in ${item.broadRegion}.`,
    };
  });

  return {
    operationId: 'resource-recommendations',
    personalizedGreeting: `Prepared locally for ${firstName} using ${matchedResources.length} public catalog matches.`,
    matchedResources,
    serverReceivedFields,
  };
}

export function reconstructHybridEstimate(
  profile: SyntheticProfile,
  localPart: LocalPrivateIntermediate,
  coefficient: ReferenceCoefficient,
  usedCachedReference = false
): ReconstructedHybridEstimateResult {
  const firstName = profile.fullName.split(' ')[0] || 'User';
  const targetReserveAmount = Number(
    (localPart.monthlyIncome * coefficient.baselineMultiplier * coefficient.regionalIndex).toFixed(2)
  );
  const recommendedMonthlySavings = Number(
    (localPart.monthlyIncome * coefficient.recommendedRatio).toFixed(2)
  );
  const monthlySavingsGap = Number(
    (recommendedMonthlySavings - localPart.monthlySavings).toFixed(2)
  );
  const monthsToTarget =
    localPart.monthlySavings > 0
      ? Number((Math.max(0, targetReserveAmount - localPart.monthlySavings) / localPart.monthlySavings).toFixed(1))
      : null;

  const actualSavingsRatePercent = Number((localPart.actualSavingsRate * 100).toFixed(1));
  const recommendedRatioPercent = Number((coefficient.recommendedRatio * 100).toFixed(1));

  const mathematicalBreakdown =
    `Target = I_local (${localPart.monthlyIncome}) × m_public (${coefficient.baselineMultiplier}) × ρ_public (${coefficient.regionalIndex}) = ${targetReserveAmount}; ` +
    `Recommended Monthly = I_local (${localPart.monthlyIncome}) × r_public (${coefficient.recommendedRatio}) = ${recommendedMonthlySavings}; ` +
    `Gap = ${recommendedMonthlySavings} - S_local (${localPart.monthlySavings}) = ${monthlySavingsGap}`;

  return {
    operationId: 'hybrid-estimate',
    personalizedFor: `${firstName} · ${profile.city} (${coefficient.broadRegion})`,
    targetReserveAmount,
    recommendedMonthlySavings,
    monthlySavingsGap,
    monthsToTarget,
    actualSavingsRatePercent,
    recommendedRatioPercent,
    unitLabel: coefficient.unitLabel,
    mathematicalBreakdown,
    coefficientUsed: coefficient,
    usedCachedReference,
  };
}
