import type {
  AgeBand,
  BroadRegion,
  TransformationRecord,
} from '@datashadow/contracts';

export function computeAgeYears(dateOfBirth: string, referenceDate = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const dob = new Date(Date.UTC(year, month - 1, day));
  if (
    dob.getUTCFullYear() !== year ||
    dob.getUTCMonth() !== month - 1 ||
    dob.getUTCDate() !== day
  ) {
    return null;
  }

  let age = referenceDate.getUTCFullYear() - year;
  const monthDiff = referenceDate.getUTCMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getUTCDate() < day)) {
    age -= 1;
  }
  return age >= 0 && age <= 130 ? age : null;
}

export function dobToAgeBand(dateOfBirth: string, referenceDate = new Date()): AgeBand {
  const age = computeAgeYears(dateOfBirth, referenceDate);
  if (age === null || age < 25) return '18-24';
  if (age < 35) return '25-34';
  if (age < 50) return '35-49';
  if (age < 65) return '50-64';
  return '65+';
}

export function dobToEligibility(
  dateOfBirth: string,
  minimumAge = 18,
  referenceDate = new Date()
): { eligible: boolean; minimumAge: number; reason: string } {
  const age = computeAgeYears(dateOfBirth, referenceDate);
  if (age === null) {
    return {
      eligible: false,
      minimumAge,
      reason: 'Date of birth is missing or invalid in YYYY-MM-DD format.',
    };
  }
  const eligible = age >= minimumAge;
  return {
    eligible,
    minimumAge,
    reason: eligible
      ? `Derived age meets the minimum threshold of ${minimumAge} years.`
      : `Derived age is below the minimum threshold of ${minimumAge} years.`,
  };
}

const CITY_REGION_LOOKUP: Record<string, BroadRegion> = {
  seattle: 'North America',
  austin: 'North America',
  toronto: 'North America',
  chicago: 'North America',
  london: 'Europe',
  berlin: 'Europe',
  dublin: 'Europe',
  paris: 'Europe',
  bengaluru: 'Asia-Pacific',
  singapore: 'Asia-Pacific',
  tokyo: 'Asia-Pacific',
  sydney: 'Asia-Pacific',
  bogota: 'Latin America',
  santiago: 'Latin America',
  nairobi: 'Middle East & Africa',
  dubai: 'Middle East & Africa',
};

export function cityToBroadRegion(city: string, fallbackRegion: BroadRegion): BroadRegion {
  const normalized = city.trim().toLowerCase();
  return CITY_REGION_LOOKUP[normalized] ?? fallbackRegion;
}

export function numericToBracket(value: number, step = 1000): string {
  if (!Number.isFinite(value) || value < 0) return '0-999';
  const lower = Math.floor(value / step) * step;
  const upper = lower + step - 1;
  return `${lower}-${upper}`;
}

export function generateOpaqueNonce(byteLength = 12): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Constructs an outbound payload exclusively from an explicit allowlist of keys.
 * Never clones or forwards unapproved fields from the source record.
 */
export function buildAllowlistedPayload<T extends Record<string, unknown>>(
  source: Record<string, unknown>,
  allowlist: readonly (keyof T & string)[]
): Partial<T> {
  const result: Partial<T> = {};
  for (const key of allowlist) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key] as T[typeof key];
    }
  }
  return result;
}

export function createTransformationSummary(
  id: TransformationRecord['id'],
  sourceFields: string[],
  outputField: string,
  description: string,
  beforePreview: string,
  afterPreview: string
): TransformationRecord {
  return {
    id,
    sourceFields,
    outputField,
    description,
    beforePreview,
    afterPreview,
  };
}
