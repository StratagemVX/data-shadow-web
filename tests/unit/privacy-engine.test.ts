import { describe, expect, it } from 'vitest';
import {
  buildAllowlistedPayload,
  calculateDataReductionPercent,
  cityToBroadRegion,
  classifyField,
  classifyProfile,
  dobToAgeBand,
  dobToEligibility,
  generateOpaqueNonce,
  generateSyntheticProfile,
  maskSensitiveValue,
  measureUtf8Bytes,
  numericToBracket,
} from '@datashadow/privacy-engine';

describe('Sensitivity Classification Engine', () => {
  it('classifies known fields across P0-P4 accurately', () => {
    const profile = generateSyntheticProfile(0);
    const results = classifyProfile(profile as unknown as Record<string, unknown>);
    const byName = Object.fromEntries(results.map((r) => [r.fieldName, r]));

    expect(byName.referenceCategory?.sensitivity).toBe('P0');
    expect(byName.broadRegion?.sensitivity).toBe('P1');
    expect(byName.interests?.sensitivity).toBe('P1');
    expect(byName.fullName?.sensitivity).toBe('P2');
    expect(byName.email?.sensitivity).toBe('P2');
    expect(byName.dateOfBirth?.sensitivity).toBe('P3');
    expect(byName.monthlyIncome?.sensitivity).toBe('P3');
    expect(byName.syntheticNationalId?.sensitivity).toBe('P4');
  });

  it('defaults unknown fields restrictively to P3 and marks them ambiguous', () => {
    const cls = classifyField('unregisteredCustomInput', 'arbitrary-text');
    expect(cls.sensitivity).toBe('P3');
    expect(cls.ambiguous).toBe(true);
    expect(cls.transmissionEligibility).toBe('MINIMIZED_ONLY');
  });

  it('elevates P1 fields when value matches email or secret patterns without downgrading P3', () => {
    const emailInP1 = classifyField('broadRegion', 'someone@synthetic.invalid');
    expect(emailInP1.sensitivity).toBe('P2');
    expect(emailInP1.ambiguous).toBe(true);

    const emailInNote = classifyField('customNote', 'someone@synthetic.invalid');
    expect(emailInNote.sensitivity).toBe('P3');

    const tokenInCustom = classifyField('customNote', 'sk-synthetic-test-12345');
    expect(tokenInCustom.sensitivity).toBe('P4');
  });

  it('supports manual override on ambiguous fields while preventing mandatory P2-P4 downgrades', () => {
    const cls = classifyField('customNote', 'public-label', 'P1');
    expect(cls.sensitivity).toBe('P1');
    expect(cls.overridden).toBe(true);

    // Mandatory P4 and non-ambiguous P3/P2 fields must reject downgrade attempts
    const p4Downgrade = classifyField('syntheticNationalId', 'SYNTH-ID-9942-001', 'P0');
    expect(p4Downgrade.sensitivity).toBe('P4');
    expect(p4Downgrade.overridden).toBe(false);

    const p3Downgrade = classifyField('dateOfBirth', '1997-08-14', 'P0');
    expect(p3Downgrade.sensitivity).toBe('P3');
    expect(p3Downgrade.overridden).toBe(false);

    // Escalation is always permitted
    const escalated = classifyField('broadRegion', 'North America', 'P3');
    expect(escalated.sensitivity).toBe('P3');
    expect(escalated.overridden).toBe(true);

    expect(maskSensitiveValue('aarav@synthetic.invalid', 'P2')).toBe('a***@synthetic.invalid');
    expect(maskSensitiveValue('1997-08-14', 'P3')).toBe('1997-**-**');
    expect(maskSensitiveValue('SYNTH-ID-9942', 'P4')).toContain('redacted');
  });
});

describe('Data Minimization & UTF-8 Byte Metrics', () => {
  it('derives eligibility and age bands from date of birth', () => {
    const refDate = new Date('2026-12-04T00:00:00Z');
    expect(dobToEligibility('1997-08-14', 18, refDate).eligible).toBe(true);
    expect(dobToEligibility('2012-05-01', 18, refDate).eligible).toBe(false);
    expect(dobToAgeBand('1997-08-14', refDate)).toBe('25-34');
    expect(dobToAgeBand('1955-01-10', refDate)).toBe('65+');
  });

  it('generalizes city to broad region and brackets numeric amounts', () => {
    expect(cityToBroadRegion('Seattle', 'Europe')).toBe('North America');
    expect(cityToBroadRegion('UnknownVille', 'Europe')).toBe('Europe');
    expect(numericToBracket(5200, 1000)).toBe('5000-5999');
  });

  it('builds outbound payloads strictly from explicit allowlists', () => {
    const profile = generateSyntheticProfile(0);
    const minimized = buildAllowlistedPayload(
      profile as unknown as Record<string, unknown>,
      ['broadRegion', 'interests']
    );
    expect(Object.keys(minimized)).toEqual(['broadRegion', 'interests']);
    expect((minimized as Record<string, unknown>).email).toBeUndefined();
    expect((minimized as Record<string, unknown>).syntheticNationalId).toBeUndefined();
  });

  it('measures true UTF-8 byte lengths rather than JS string length', () => {
    const multiByte = { label: '€🔒' };
    const json = JSON.stringify(multiByte);
    expect(measureUtf8Bytes(multiByte)).toBeGreaterThan(json.length);
    expect(calculateDataReductionPercent(400, 100)).toBe(75);
    expect(generateOpaqueNonce(8)).toHaveLength(16);
  });
});
