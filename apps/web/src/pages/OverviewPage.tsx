import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Lock, Network, WifiOff } from 'lucide-react';
import { Panel, StatusBadge } from '@datashadow/design-system';
import { OPERATION_REGISTRY } from '@datashadow/computation-engine';
import { TrustBoundaryDiagram } from '../components/TrustBoundaryDiagram.js';
import { usePrivacy } from '../state/PrivacyContext.js';

export function OverviewPage() {
  const { baselineBytes, latestDecision, networkLogs } = usePrivacy();

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Keep personal data where it belongs.
          </h1>
          <p className="page-subtitle">
            Process sensitive fields in the browser, send only allowlisted derived values when
            remote data is required, and inspect every outbound byte.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link to="/lab" className="ds-btn ds-btn--primary ds-btn--md">
            <span>Open Privacy Lab</span>
            <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
          <Link to="/architecture" className="ds-btn ds-btn--secondary ds-btn--md">
            <span>Inspect architecture</span>
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="ds-stat">
          <div className="ds-stat__label">Sensitivity tiers</div>
          <div className="ds-stat__value tabular-nums">P0–P4</div>
          <div className="ds-stat__meta">Deterministic local field classifier</div>
        </div>
        <div className="ds-stat">
          <div className="ds-stat__label">Registered operations</div>
          <div className="ds-stat__value tabular-nums">{OPERATION_REGISTRY.length}</div>
          <div className="ds-stat__meta">Local, remote, hybrid, and blocked</div>
        </div>
        <div className="ds-stat">
          <div className="ds-stat__label">Mandatory account</div>
          <div className="ds-stat__value">None</div>
          <div className="ds-stat__meta">All lab scenarios run unauthenticated</div>
        </div>
        <div className="ds-stat">
          <div className="ds-stat__label">Synthetic profile size</div>
          <div className="ds-stat__value tabular-nums">{baselineBytes} B</div>
          <div className="ds-stat__meta">UTF-8 baseline held in memory</div>
        </div>
      </div>

      <div className="two-col">
        <Panel
          title="Live trust boundary model"
          description="Reflects the active session state from the Privacy Lab."
        >
          <TrustBoundaryDiagram
            decision={latestDecision}
            transmittedBytes={networkLogs[0]?.requestUtf8Bytes ?? 0}
            baselineBytes={baselineBytes}
            operationName={latestDecision?.operationId ?? 'No run yet'}
          />
        </Panel>

        <Panel
          title="Four verifiable privacy scenarios"
          description="Run each scenario in the Privacy Lab to inspect classification, outbound bytes, and server minimization."
        >
          <div className="stack-md">
            <div className="ds-notice">
              <div className="ds-notice__title" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Cpu size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Scenario A — Local eligibility computation</span>
              </div>
              <div className="ds-notice__body">
                Evaluates date of birth in a browser Web Worker. Produces 0 B of outbound computation traffic.
              </div>
            </div>

            <div className="ds-notice">
              <div className="ds-notice__title" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Network size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Scenario B — Minimized resource recommendations</span>
              </div>
              <div className="ds-notice__body">
                Strips name, email, phone, and exact DOB locally; sends only age band, broad region, and interests to PostgreSQL.
              </div>
            </div>

            <div className="ds-notice">
              <div className="ds-notice__title" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Lock size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Scenario C — Hybrid private-local + public-reference estimate</span>
              </div>
              <div className="ds-notice__body">
                Keeps income and savings on-device while retrieving public regional coefficients from the API.
              </div>
            </div>

            <div className="ds-notice">
              <div className="ds-notice__title" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <WifiOff size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Scenario D — Offline capability & safe deferral</span>
              </div>
              <div className="ds-notice__body">
                Local computations and cached public references continue operating; remote lookups defer cleanly without storing raw PII.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusBadge tone="neutral">No generative AI dependency</StatusBadge>
              <StatusBadge tone="neutral">Strict Zod server validation</StatusBadge>
              <Link to="/docs" className="ds-btn ds-btn--secondary ds-btn--sm">
                Read API &amp; SDK docs
              </Link>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
