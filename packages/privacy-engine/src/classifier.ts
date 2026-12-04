import {
  SENSITIVITY_CATALOG,
  SENSITIVITY_RANK,
  type FieldClassification,
  type SensitivityLevel,
  type TransformationId,
} from '@datashadow/contracts';
import { measureUtf8Bytes } from './metrics.js';

interface SchemaRule {
  label: string;
  level: SensitivityLevel;
  reason: string;
  transformations: TransformationId[];
  ambiguous?: boolean;
  ambiguityNote?: string;
}

const KNOWN_FIELD_SCHEMA: Record<string, SchemaRule> = {
  referenceCategory: {
    label: 'Reference category',
    level: 'P0',
    reason: 'Public catalog category identifier with no personal linkage.',
    transformations: ['allowlist_projection'],
  },
  interests: {
    label: 'Topic interests',
    level: 'P1',
    reason: 'General non-identifying preference categories.',
    transformations: ['allowlist_projection', 'strip_direct_identifiers'],
  },
  broadRegion: {
    label: 'Broad region',
    level: 'P1',
    reason: 'Macro-geographic region spanning millions of residents.',
    transformations: ['allowlist_projection'],
  },
  fullName: {
    label: 'Full name',
    level: 'P2',
    reason: 'Direct personal identifier (name).',
    transformations: ['strip_direct_identifiers'],
  },
  email: {
    label: 'Email address',
    level: 'P2',
    reason: 'Direct personal contact identifier.',
    transformations: ['strip_direct_identifiers'],
  },
  phone: {
    label: 'Phone number',
    level: 'P2',
    reason: 'Direct personal telephone identifier.',
    transformations: ['strip_direct_identifiers'],
  },
  city: {
    label: 'City',
    level: 'P2',
    reason: 'Local municipality narrows location when combined with other attributes.',
    transformations: ['city_to_broad_region', 'strip_direct_identifiers'],
    ambiguous: true,
    ambiguityNote: 'Small towns can act as quasi-identifiers; generalize to broad region before remote use.',
  },
  dateOfBirth: {
    label: 'Date of birth',
    level: 'P3',
    reason: 'Exact birth date is highly identifying and enables identity correlation.',
    transformations: ['dob_to_eligibility', 'age_to_band', 'strip_direct_identifiers'],
  },
  exactAddress: {
    label: 'Residential street address',
    level: 'P3',
    reason: 'Precise physical location reveals home residence.',
    transformations: ['city_to_broad_region', 'strip_direct_identifiers'],
  },
  monthlyIncome: {
    label: 'Monthly income',
    level: 'P3',
    reason: 'Private personal financial figure.',
    transformations: ['numeric_to_bracket', 'local_aggregation'],
  },
  monthlySavings: {
    label: 'Monthly savings',
    level: 'P3',
    reason: 'Private personal financial figure.',
    transformations: ['numeric_to_bracket', 'local_aggregation'],
  },
  syntheticNationalId: {
    label: 'Government ID (synthetic)',
    level: 'P4',
    reason: 'Restricted government-style identifier; transmission strictly prohibited.',
    transformations: ['strip_direct_identifiers'],
  },
  customNote: {
    label: 'Free-text note',
    level: 'P3',
    reason: 'Unstructured user text may contain accidental PII or secrets.',
    transformations: ['strip_direct_identifiers'],
    ambiguous: true,
    ambiguityNote: 'Free-text fields are treated restrictively unless manually verified as P0/P1.',
  },
};

// Bounded, linear-time regexes without nested quantifiers (safe against ReDoS)
const EMAIL_VALUE_RE = /^[^\s@]{1,64}@[^\s@]{1,128}\.[^\s@]{2,24}$/;
const PHONE_VALUE_RE = /^\+?[0-9][0-9\-\s()]{6,20}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SECRET_KEY_RE = /^(sk-|pk_live|ghp_|eyJ[A-Za-z0-9_-]{8,}|SYNTH-ID-|PASS-)/i;
const CREDENTIAL_NAME_RE = /(password|secret|token|apikey|api_key|ssn|passport|national_id|nationalid|tax_id)/i;
const FINANCIAL_NAME_RE = /(income|salary|balance|savings|debt|credit|account)/i;
const PII_NAME_RE = /(name|email|mail|phone|mobile|address|street|birth|dob)/i;

export function maskSensitiveValue(value: unknown, level: SensitivityLevel): string {
  if (value === null || value === undefined) return '—';
  if (Array.isArray(value)) {
    return level === 'P0' || level === 'P1' ? value.join(', ') : `[${value.length} masked items]`;
  }
  const str = String(value).trim();
  if (str.length === 0) return '(empty)';
  if (level === 'P0' || level === 'P1') return str;
  if (level === 'P4') return `•••• (${str.length} chars redacted)`;
  if (EMAIL_VALUE_RE.test(str)) {
    const [local, domain] = str.split('@');
    return `${local?.slice(0, 1) ?? '*'}***@${domain ?? '***'}`;
  }
  if (ISO_DATE_RE.test(str)) {
    return `${str.slice(0, 4)}-**-**`;
  }
  if (typeof value === 'number') {
    return '[masked numeric figure]';
  }
  if (str.length <= 4) return '••••';
  return `${str.slice(0, 2)}•••${str.slice(-2)}`;
}

export function classifyField(
  fieldName: string,
  value: unknown,
  override?: SensitivityLevel
): FieldClassification {
  const known = KNOWN_FIELD_SCHEMA[fieldName];
  const strVal = Array.isArray(value) ? value.join(',') : String(value ?? '').trim();

  let inferred: SensitivityLevel = 'P3';
  let label = known?.label ?? fieldName;
  let reason = known?.reason ?? 'Unknown field defaults to restrictive P3 classification.';
  let transformations: TransformationId[] = known?.transformations ?? ['strip_direct_identifiers'];
  let ambiguous = known?.ambiguous ?? false;
  let ambiguityNote = known?.ambiguityNote;

  if (known) {
    inferred = known.level;
  } else if (CREDENTIAL_NAME_RE.test(fieldName) || SECRET_KEY_RE.test(strVal)) {
    inferred = 'P4';
    reason = 'Matches credential, secret, or restricted identifier rule.';
  } else if (FINANCIAL_NAME_RE.test(fieldName)) {
    inferred = 'P3';
    reason = 'Field name indicates personal financial data.';
    transformations = ['numeric_to_bracket', 'local_aggregation'];
  } else if (PII_NAME_RE.test(fieldName)) {
    inferred = 'P2';
    reason = 'Field name indicates personal identifying information.';
  } else {
    inferred = 'P3';
    ambiguous = true;
    ambiguityNote = 'Unregistered field name defaulted to P3; review before allowing remote use.';
  }

  // Cross-check value patterns against declared schema to catch accidental leakage (e.g. email in customNote)
  if (strVal.length > 0) {
    if (SECRET_KEY_RE.test(strVal) && inferred !== 'P4') {
      inferred = 'P4';
      reason = 'Value pattern resembles a restricted token or synthetic ID.';
      ambiguous = true;
      ambiguityNote = 'Value elevated to P4 due to secret/ID pattern match.';
    } else if (EMAIL_VALUE_RE.test(strVal) && (inferred === 'P0' || inferred === 'P1')) {
      inferred = 'P2';
      reason = 'Value matches an email address pattern inside a low-sensitivity field.';
      ambiguous = true;
      ambiguityNote = 'Elevated to P2 because value appears to be an email address.';
    } else if (PHONE_VALUE_RE.test(strVal) && (inferred === 'P0' || inferred === 'P1')) {
      inferred = 'P2';
      reason = 'Value matches a telephone number pattern.';
      ambiguous = true;
      ambiguityNote = 'Elevated to P2 because value resembles a phone number.';
    }
  }

  // Mandatory privacy guard: non-ambiguous fields and P4 secrets cannot be downgraded below
  // their inferred floor; overrides may always escalate sensitivity, and may only lower
  // sensitivity on explicitly ambiguous fields (except P4 secrets).
  let effectiveLevel: SensitivityLevel = inferred;
  if (override !== undefined) {
    const canLower = ambiguous && inferred !== 'P4';
    if (SENSITIVITY_RANK[override] >= SENSITIVITY_RANK[inferred] || canLower) {
      effectiveLevel = override;
    }
  }
  const meta = SENSITIVITY_CATALOG[effectiveLevel];

  return {
    fieldName,
    label,
    maskedPreview: maskSensitiveValue(value, effectiveLevel),
    sensitivity: effectiveLevel,
    inferredSensitivity: inferred,
    overridden: effectiveLevel !== inferred,
    ambiguous,
    ambiguityNote,
    reason,
    permittedExecutionLocation: meta.defaultExecutionLocation,
    allowedTransformations: transformations,
    transmissionEligibility: meta.defaultTransmissionEligibility,
    retentionPolicy: meta.retentionPolicy,
    utf8Bytes: measureUtf8Bytes({ [fieldName]: value }),
  };
}

export function classifyProfile(
  profile: Record<string, unknown>,
  overrides: Partial<Record<string, SensitivityLevel>> = {}
): FieldClassification[] {
  return Object.entries(profile).map(([fieldName, value]) =>
    classifyField(fieldName, value, overrides[fieldName])
  );
}
