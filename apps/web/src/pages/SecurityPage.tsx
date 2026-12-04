import { Panel, StatusBadge } from '@datashadow/design-system';

const CONTROL_ROWS = [
  {
    control: 'Strict API schema validation (Zod .strict())',
    scope: 'Rejects unknown or unminimized fields on all compute & account endpoints (4 privacy tests)',
    status: 'Implemented and verified',
    tone: 'accent' as const,
  },
  {
    control: 'Server-side scrypt (N=32768, r=8, p=1) & HMAC-SHA-256 session tokens',
    scope: 'Optional accounts; HttpOnly + SameSite=Lax cookies + timing-safe X-CSRF-Token (4 security tests)',
    status: 'Implemented and verified',
    tone: 'accent' as const,
  },
  {
    control: 'PostgreSQL schema without raw_personal_profiles table',
    scope: 'Parameterized SQL queries verified locally on embedded PGlite; Docker PostgreSQL 16 unverified on this host',
    status: 'Implemented (PGlite verified)',
    tone: 'info' as const,
  },
  {
    control: 'Content Security Policy & Helmet security headers',
    scope: 'Blocks framing, inline objects, and external script origins (verified in security & E2E suites)',
    status: 'Implemented and verified',
    tone: 'accent' as const,
  },
  {
    control: 'Service Worker cache allowlist',
    scope: 'Excludes POST, compute payloads, auth, and account routes from SW caches (verified in privacy & offline E2E)',
    status: 'Implemented and verified',
    tone: 'accent' as const,
  },
  {
    control: 'Dependency audit & CycloneDX 1.5 SBOM',
    scope: '242 packages audited (0 vulnerabilities), 309 SBOM components, 0 static secret/unsafe-sink findings',
    status: 'Implemented and verified',
    tone: 'accent' as const,
  },
  {
    control: 'Docker Compose PostgreSQL 16 + Caddy HTTPS production stack',
    scope: 'Defined in docker-compose.yml & Caddyfile; not executed live because Docker daemon is inactive on host',
    status: 'Configured (not live-verified)',
    tone: 'warning' as const,
  },
  {
    control: 'External penetration test / third-party SOC 2 audit',
    scope: 'Independent external security assessment prior to commercial SaaS launch',
    status: 'Planned',
    tone: 'warning' as const,
  },
];

export function SecurityPage() {
  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Security and privacy assurance</h1>
          <p className="page-subtitle">
            Public disclosure of DataShadow Web data boundaries, security controls, verification
            status, and known limitations. Verification date: 2026-12-04.
          </p>
        </div>
      </div>

      <div className="two-col">
        <Panel title="Data disposition">
          <div className="stack-md">
            <div>
              <strong>Stays on device (browser memory):</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', color: 'var(--text-secondary)' }}>
                <li>Full name, email address, phone number, and street address (P2–P3)</li>
                <li>Exact date of birth and private income/savings figures (P3)</li>
                <li>Synthetic government-style identifiers and credentials (P4)</li>
                <li>Unregistered / ambiguous custom fields (P3 default)</li>
              </ul>
            </div>

            <div>
              <strong>May leave device (only with policy + consent):</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', color: 'var(--text-secondary)' }}>
                <li>Coarse age band (e.g. 25–34), macro-region, and topic interests for recommendations</li>
                <li>Public reference category and macro-region for hybrid benchmark lookup</li>
              </ul>
            </div>
          </div>
        </Panel>

        <Panel title="Retention, offline behavior & limitations">
          <div className="stack-md" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            <div>
              <strong>Retention policy:</strong> Synthetic profiles reside strictly in volatile
              React state and clear on page reload or clicking Reset lab. Server{' '}
              <span className="mono">execution_metadata</span> records only operation ID, mode,
              UTF-8 byte counts, and timing.
            </div>
            <div>
              <strong>Known limitations:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
                <li>
                  Client-side JavaScript memory cannot guarantee cryptographic zeroization after GC
                  or defend against an already-compromised browser extension or XSS payload.
                </li>
                <li>
                  Combining multiple P1 fields (age band + region + rare interests) still carries
                  residual quasi-identifier linkage risk; DataShadow does not claim formal k-anonymity.
                </li>
              </ul>
            </div>
            <div>
              <strong>Vulnerability reporting:</strong> See <span className="mono">SECURITY.md</span>{' '}
              in the repository for coordinated disclosure instructions.
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Security controls verification table">
        <div className="table-scroll" tabIndex={0} aria-label="Security controls verification table">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Control</th>
                <th>Scope</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {CONTROL_ROWS.map((row) => (
                <tr key={row.control}>
                  <td><strong>{row.control}</strong></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.scope}</td>
                  <td>
                    <StatusBadge tone={row.tone}>{row.status}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
