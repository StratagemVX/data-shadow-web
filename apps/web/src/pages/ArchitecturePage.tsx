import { Panel, StatusBadge } from '@datashadow/design-system';
import { TrustBoundaryDiagram } from '../components/TrustBoundaryDiagram.js';
import { usePrivacy } from '../state/PrivacyContext.js';

export function ArchitecturePage() {
  const { latestDecision, networkLogs, baselineBytes } = usePrivacy();

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Architecture and trust boundaries</h1>
          <p className="page-subtitle">
            DataShadow treats the browser, network transport, Fastify API server, and PostgreSQL
            storage as distinct trust boundaries. Client-side policy checks provide privacy UX;
            server-side Zod schemas independently enforce payload bounds.
          </p>
        </div>
      </div>

      <Panel
        title="Interactive trust boundary diagram"
        description="Updates automatically with the latest execution state from the Privacy Lab."
      >
        <TrustBoundaryDiagram
          decision={latestDecision}
          transmittedBytes={networkLogs[0]?.requestUtf8Bytes ?? 0}
          baselineBytes={baselineBytes}
          operationName={latestDecision?.operationId ?? 'No active run'}
        />
      </Panel>

      <div className="two-col">
        <Panel title="Boundary separation">
          <div className="table-scroll" tabIndex={0} aria-label="Boundary separation table">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Boundary</th>
                  <th>Components</th>
                  <th>Guarantee / Enforcement</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono">TB-1 · Browser</td>
                  <td>Classifier, Policy Engine, Web Worker, Allowlist Minimizer</td>
                  <td>Raw P2–P4 fields stay in ephemeral memory; never serialized into compute calls.</td>
                </tr>
                <tr>
                  <td className="mono">TB-2 · Network</td>
                  <td>HTTPS, Explicit CORS, Rate Limit, 16 KB Compute Body Limit</td>
                  <td>Transfers only P0/P1 derived fields when consent and policy permit.</td>
                </tr>
                <tr>
                  <td className="mono">TB-3 · API Server</td>
                  <td>Fastify 5, Zod <span className="mono">.strict()</span>, Auth/CSRF, Pino Redaction</td>
                  <td>Rejects unknown properties (HTTP 400); never trusts client-only flags as authorization.</td>
                </tr>
                <tr>
                  <td className="mono">TB-4/5 · Database</td>
                  <td>PostgreSQL (<span className="mono">pg</span> / PGlite) parameterized queries</td>
                  <td>No <span className="mono">raw_personal_profiles</span> table exists anywhere in the schema.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Permitted information flows">
          <div className="stack-md">
            <div className="ds-notice">
              <div className="ds-notice__title">
                Local branch <StatusBadge tone="accent" mono>0 B outbound</StatusBadge>
              </div>
              <div className="ds-notice__body">
                Decision -&gt; Web Worker -&gt; Local computation -&gt; Result rendered directly.
              </div>
            </div>
            <div className="ds-notice">
              <div className="ds-notice__title">
                Remote &amp; hybrid branch <StatusBadge tone="warning" mono>Allowlisted P0/P1</StatusBadge>
              </div>
              <div className="ds-notice__body">
                Decision -&gt; Minimization -&gt; Schema validation -&gt; Consent check -&gt; HTTPS -&gt; Server validation -&gt; Minimal response -&gt; Browser reconstruction.
              </div>
            </div>
            <div className="ds-notice">
              <div className="ds-notice__title">
                Offline branch <StatusBadge tone="neutral" mono>Safe deferral</StatusBadge>
              </div>
              <div className="ds-notice__body">
                Connectivity check -&gt; Local tasks continue; cached public references show timestamp; uncached remote calls defer without persisting raw PII.
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
