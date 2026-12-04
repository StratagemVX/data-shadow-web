import type { SyntheticProfile } from '@datashadow/contracts';

const SYNTHETIC_PRESETS: readonly SyntheticProfile[] = [
  {
    fullName: 'Aarav Nair (Synthetic)',
    email: 'aarav.nair.demo@synthetic.invalid',
    phone: '+1-555-0148',
    dateOfBirth: '1997-08-14',
    exactAddress: '742 Evergreen Terrace, Apt 4B',
    city: 'Seattle',
    broadRegion: 'North America',
    monthlyIncome: 5200,
    monthlySavings: 1150,
    interests: ['privacy-tools', 'developer-security'],
    referenceCategory: 'emergency-reserve-baseline',
    syntheticNationalId: 'SYNTH-ID-9942-001',
    customNote: 'Evaluating local eligibility without transmitting personal details',
  },
  {
    fullName: 'Maya Lindqvist (Synthetic)',
    email: 'maya.lindqvist.demo@synthetic.invalid',
    phone: '+44-20-7946-0192',
    dateOfBirth: '1988-03-22',
    exactAddress: '18 Regent Crescent, Flat 2',
    city: 'London',
    broadRegion: 'Europe',
    monthlyIncome: 6400,
    monthlySavings: 1800,
    interests: ['digital-rights', 'offline-resilience'],
    referenceCategory: 'privacy-budget-standard',
    syntheticNationalId: 'SYNTH-ID-4410-882',
    customNote: 'Testing hybrid financial benchmark with regional reference index',
  },
  {
    fullName: 'Kenji Takahashi (Synthetic)',
    email: 'kenji.takahashi.demo@synthetic.invalid',
    phone: '+65-6700-0119',
    dateOfBirth: '1972-11-05',
    exactAddress: '91 Marina View #12-04',
    city: 'Singapore',
    broadRegion: 'Asia-Pacific',
    monthlyIncome: 7800,
    monthlySavings: 2400,
    interests: ['financial-literacy', 'local-healthcare'],
    referenceCategory: 'household-energy-benchmark',
    syntheticNationalId: 'SYNTH-ID-7731-519',
    customNote: 'Comparing baseline serialized profile bytes vs minimized payload',
  },
];

export function generateSyntheticProfile(presetIndex?: number): SyntheticProfile {
  const index =
    typeof presetIndex === 'number'
      ? Math.abs(presetIndex) % SYNTHETIC_PRESETS.length
      : Math.floor(Math.random() * SYNTHETIC_PRESETS.length);
  const template = SYNTHETIC_PRESETS[index] ?? SYNTHETIC_PRESETS[0]!;
  return {
    ...template,
    interests: [...template.interests],
  };
}

export function getAllSyntheticPresets(): readonly SyntheticProfile[] {
  return SYNTHETIC_PRESETS;
}
