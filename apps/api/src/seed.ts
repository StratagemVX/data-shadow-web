import { OPERATION_REGISTRY } from '@datashadow/computation-engine';
import { POLICY_CATALOG } from '@datashadow/policy-engine';
import type { BroadRegion, InterestCategory, ReferenceCategory } from '@datashadow/contracts';
import type { DatabaseClient } from './db.js';

interface SeedResource {
  id: string;
  title: string;
  category: InterestCategory;
  broadRegion: BroadRegion | 'Global';
  ageBands: string[];
  summary: string;
  resourceUrl: string;
}

const PUBLIC_RESOURCES_SEED: SeedResource[] = [
  {
    id: 'res-priv-01',
    title: 'Browser Content Security & Cookie Isolation Guide',
    category: 'privacy-tools',
    broadRegion: 'Global',
    ageBands: ['18-24', '25-34', '35-49', '50-64', '65+'],
    summary: 'Reference guide for configuring strict CSP, SameSite cookies, and local-first storage boundaries.',
    resourceUrl: 'https://owasp.org/www-project-web-security-testing-guide/',
  },
  {
    id: 'res-priv-02',
    title: 'Client-Side Data Minimization Checklist',
    category: 'privacy-tools',
    broadRegion: 'North America',
    ageBands: ['25-34', '35-49', '50-64'],
    summary: 'Practical checklist for stripping direct identifiers before SaaS API submissions.',
    resourceUrl: 'https://csrc.nist.gov/projects/privacy-engineering',
  },
  {
    id: 'res-dev-01',
    title: 'OWASP API Security Top 10 Verification Handbook',
    category: 'developer-security',
    broadRegion: 'Global',
    ageBands: ['18-24', '25-34', '35-49', '50-64'],
    summary: 'Concrete mitigation patterns for strict schema validation, authorization, and rate limits.',
    resourceUrl: 'https://owasp.org/API-Security/',
  },
  {
    id: 'res-dev-02',
    title: 'EU Data Protection Engineering Patterns',
    category: 'developer-security',
    broadRegion: 'Europe',
    ageBands: ['25-34', '35-49', '50-64'],
    summary: 'Technical implementation guidance for purpose limitation and edge data minimization.',
    resourceUrl: 'https://www.enisa.europa.eu/topics/data-protection',
  },
  {
    id: 'res-fin-01',
    title: 'Emergency Liquidity Ratio Benchmarks',
    category: 'financial-literacy',
    broadRegion: 'Asia-Pacific',
    ageBands: ['25-34', '35-49', '50-64'],
    summary: 'Regional household savings-to-expense buffer methodologies without third-party bank aggregation.',
    resourceUrl: 'https://www.oecd.org/financial/education/',
  },
  {
    id: 'res-fin-02',
    title: 'Personal Budget Categorization Workbook (Offline)',
    category: 'financial-literacy',
    broadRegion: 'North America',
    ageBands: ['18-24', '25-34', '35-49'],
    summary: 'Zero-telemetry budgeting worksheet template calculated entirely in local memory.',
    resourceUrl: 'https://www.consumerfinance.gov/consumer-tools/',
  },
  {
    id: 'res-hlth-01',
    title: 'Community Preventive Care Directory',
    category: 'local-healthcare',
    broadRegion: 'Asia-Pacific',
    ageBands: ['35-49', '50-64', '65+'],
    summary: 'Public preventive screening schedules indexed by age band and macro-region.',
    resourceUrl: 'https://www.who.int/health-topics/',
  },
  {
    id: 'res-hlth-02',
    title: 'Regional Telehealth Privacy Standards',
    category: 'local-healthcare',
    broadRegion: 'Europe',
    ageBands: ['18-24', '25-34', '35-49', '50-64', '65+'],
    summary: 'Guidance on evaluating telehealth portals for minimal data collection.',
    resourceUrl: 'https://www.edpb.europa.eu/',
  },
  {
    id: 'res-rights-01',
    title: 'Data Subject Erasure & Portability Templates',
    category: 'digital-rights',
    broadRegion: 'Europe',
    ageBands: ['18-24', '25-34', '35-49', '50-64', '65+'],
    summary: 'Standardized request templates for verifying deletion and retention schedules.',
    resourceUrl: 'https://gdpr-info.eu/',
  },
  {
    id: 'res-rights-02',
    title: 'Regional Consumer Privacy Rights Overview',
    category: 'digital-rights',
    broadRegion: 'Latin America',
    ageBands: ['18-24', '25-34', '35-49'],
    summary: 'Overview of consent withdrawal and purpose-limitation standards.',
    resourceUrl: 'https://www.oas.org/',
  },
  {
    id: 'res-off-01',
    title: 'Service Worker Cache Isolation Architecture',
    category: 'offline-resilience',
    broadRegion: 'Global',
    ageBands: ['18-24', '25-34', '35-49', '50-64', '65+'],
    summary: 'Patterns for offline-capable PWAs that exclude private API payloads from browser caches.',
    resourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API',
  },
  {
    id: 'res-off-02',
    title: 'Low-Connectivity Local Computation Kit',
    category: 'offline-resilience',
    broadRegion: 'Middle East & Africa',
    ageBands: ['18-24', '25-34', '35-49', '50-64'],
    summary: 'Reference guide for deterministic Web Worker execution under intermittent links.',
    resourceUrl: 'https://web.dev/learn/pwa/',
  },
];

interface CoefficientSeed {
  category: ReferenceCategory;
  broadRegion: BroadRegion;
  baselineMultiplier: number;
  regionalIndex: number;
  recommendedRatio: number;
  unitLabel: string;
  formulaNote: string;
}

const REGIONS: BroadRegion[] = [
  'North America',
  'Europe',
  'Asia-Pacific',
  'Latin America',
  'Middle East & Africa',
];

const REGIONAL_INDEX_MAP: Record<BroadRegion, number> = {
  'North America': 1.08,
  Europe: 1.05,
  'Asia-Pacific': 0.96,
  'Latin America': 0.89,
  'Middle East & Africa': 0.91,
};

const CATEGORY_BASELINES: Record<
  ReferenceCategory,
  { multiplier: number; ratio: number; unit: string; note: string }
> = {
  'emergency-reserve-baseline': {
    multiplier: 3.5,
    ratio: 0.2,
    unit: 'USD-eq',
    note: '3.5-month baseline reserve adjusted by regional cost index; 20% target savings ratio.',
  },
  'privacy-budget-standard': {
    multiplier: 1.2,
    ratio: 0.12,
    unit: 'USD-eq',
    note: 'Annual household digital-resilience allocation calibrated by regional index.',
  },
  'household-energy-benchmark': {
    multiplier: 2.1,
    ratio: 0.15,
    unit: 'USD-eq',
    note: '2.1-month utility resilience buffer adjusted by regional index.',
  },
};

export async function seedDatabase(db: DatabaseClient): Promise<void> {
  for (const policy of POLICY_CATALOG) {
    await db.query(
      `INSERT INTO privacy_policies (id, version, name, description, rules_json, is_default)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)
       ON CONFLICT (id) DO UPDATE SET
         version = EXCLUDED.version,
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         rules_json = EXCLUDED.rules_json,
         is_default = EXCLUDED.is_default`,
      [
        policy.id,
        policy.version,
        policy.name,
        policy.description,
        JSON.stringify(policy),
        policy.id === 'policy-zero-trust-v1',
      ]
    );
  }

  for (const op of OPERATION_REGISTRY) {
    await db.query(
      `INSERT INTO operation_definitions (id, name, operation_class, policy_version, definition_json)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         operation_class = EXCLUDED.operation_class,
         policy_version = EXCLUDED.policy_version,
         definition_json = EXCLUDED.definition_json,
         updated_at = NOW()`,
      [op.id, op.name, op.operationClass, op.policyVersion, JSON.stringify(op)]
    );
  }

  for (const res of PUBLIC_RESOURCES_SEED) {
    await db.query(
      `INSERT INTO public_resources (id, title, category, broad_region, age_bands, summary, resource_url)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         category = EXCLUDED.category,
         broad_region = EXCLUDED.broad_region,
         age_bands = EXCLUDED.age_bands,
         summary = EXCLUDED.summary,
         resource_url = EXCLUDED.resource_url`,
      [
        res.id,
        res.title,
        res.category,
        res.broadRegion,
        JSON.stringify(res.ageBands),
        res.summary,
        res.resourceUrl,
      ]
    );
  }

  const coeffSeeds: CoefficientSeed[] = [];
  for (const [category, cfg] of Object.entries(CATEGORY_BASELINES) as Array<
    [ReferenceCategory, (typeof CATEGORY_BASELINES)[ReferenceCategory]]
  >) {
    for (const region of REGIONS) {
      const regIdx = REGIONAL_INDEX_MAP[region];
      if (regIdx === undefined) continue;
      coeffSeeds.push({
        category,
        broadRegion: region,
        baselineMultiplier: cfg.multiplier,
        regionalIndex: regIdx,
        recommendedRatio: cfg.ratio,
        unitLabel: cfg.unit,
        formulaNote: cfg.note,
      });
    }
  }

  for (const c of coeffSeeds) {
    await db.query(
      `INSERT INTO reference_coefficients
         (category, broad_region, baseline_multiplier, regional_index, recommended_ratio, unit_label, formula_note, source_version)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (category, broad_region) DO UPDATE SET
         baseline_multiplier = EXCLUDED.baseline_multiplier,
         regional_index = EXCLUDED.regional_index,
         recommended_ratio = EXCLUDED.recommended_ratio,
         unit_label = EXCLUDED.unit_label,
         formula_note = EXCLUDED.formula_note`,
      [
        c.category,
        c.broadRegion,
        c.baselineMultiplier,
        c.regionalIndex,
        c.recommendedRatio,
        c.unitLabel,
        c.formulaNote,
        '2026.1',
      ]
    );
  }
}
