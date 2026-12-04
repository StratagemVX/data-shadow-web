import type { DecisionRecord } from '@datashadow/contracts';
import { ArrowDown } from 'lucide-react';
import { StatusBadge } from '@datashadow/design-system';

interface TrustBoundaryDiagramProps {
  decision: DecisionRecord | null;
  transmittedBytes: number;
  baselineBytes: number;
  operationName: string;
}

export function TrustBoundaryDiagram({
  decision,
  transmittedBytes,
  baselineBytes,
  operationName,
}: TrustBoundaryDiagramProps) {
  const mode = decision?.selectedMode;
  const isBlocked = mode === 'BLOCKED';
  const isLocal = mode === 'LOCAL';
  const isOfflineDeferred = mode === 'DEFERRED_OFFLINE';
  const isRemote = mode === 'MINIMIZED_REMOTE' || mode === 'HYBRID';
  const usedNetwork = isRemote && transmittedBytes > 0;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const transportProtocol = isHttps ? 'HTTPS' : 'HTTP (local dev; HTTPS in production)';

  return (
    <div className="flow-diagram" aria-label="Live trust boundary data flow diagram">
      <div className="boundary-connector" aria-hidden="true">
        <ArrowDown size={14} strokeWidth={1.5} />
      </div>

      <div className="boundary-box">
        <div className="boundary-title">
          <span>Trust boundary — User device (browser)</span>
          <StatusBadge tone="accent" mono>
            {baselineBytes} B held locally
          </StatusBadge>
        </div>

        <div className="flow-nodes">
          <div className={`flow-node ${decision ? 'flow-node--active' : ''}`}>
            <div className="flow-node__title">1. Input & Classifier</div>
            <div className="flow-node__meta">
              {decision
                ? `Max sensitivity ${decision.highestInputSensitivity} · masked in UI`
                : 'Classifies P0–P4 fields locally'}
            </div>
          </div>

          <div
            className={`flow-node ${
              isBlocked ? 'flow-node--blocked' : decision ? 'flow-node--active' : ''
            }`}
          >
            <div className="flow-node__title">2. Policy & Decision Engine</div>
            <div className="flow-node__meta">
              {decision ? `${decision.selectedMode} (${operationName})` : 'Evaluates policy & consent'}
            </div>
          </div>

          <div
            className={`flow-node ${
              isLocal || mode === 'HYBRID'
                ? 'flow-node--active'
                : isBlocked
                  ? 'flow-node--blocked'
                  : ''
            }`}
          >
            <div className="flow-node__title">
              {isLocal ? '3. Web Worker (Local)' : '3. Minimization & Worker'}
            </div>
            <div className="flow-node__meta">
              {isLocal
                ? 'All computation finished on device'
                : isBlocked
                  ? 'Transmission blocked by policy'
                  : decision
                    ? `${decision.transformations.length} transformations applied`
                    : 'Strips P2–P4 before egress'}
            </div>
          </div>
        </div>
      </div>

      <div className="boundary-connector" aria-hidden="true">
        <ArrowDown size={14} strokeWidth={1.5} />
      </div>

      <div className="network-crossing">
        <span className="mono">
          Network Boundary (TB-2):{' '}
          {usedNetwork
            ? `${transportProtocol} allowlisted payload (${transmittedBytes} B UTF-8)`
            : isOfflineDeferred
              ? 'Offline — remote request deferred without storing raw inputs'
              : isBlocked
                ? 'Blocked — 0 B transmitted'
                : '0 B computation payload sent'}
        </span>
        <StatusBadge
          tone={
            isBlocked
              ? 'danger'
              : usedNetwork
                ? 'warning'
                : isOfflineDeferred
                  ? 'warning'
                  : 'accent'
          }
          mono
        >
          {usedNetwork ? 'MINIMIZED EGRESS' : isBlocked ? 'BLOCKED' : 'ZERO EGRESS'}
        </StatusBadge>
      </div>

      <div className="boundary-connector" aria-hidden="true">
        <ArrowDown size={14} strokeWidth={1.5} />
      </div>

      <div className="boundary-box boundary-box--server">
        <div className="boundary-title">
          <span>Trust boundary — API server &amp; PostgreSQL</span>
          <StatusBadge tone="neutral" mono>
            {usedNetwork ? 'Zod .strict() verified' : 'Idle / Bypassed'}
          </StatusBadge>
        </div>

        <div className={`flow-node ${usedNetwork ? 'flow-node--remote' : ''}`}>
          <div className="flow-node__title">4. Server Computation</div>
          <div className="flow-node__meta">
            {usedNetwork
              ? `Approved derived inputs: [${decision?.approvedOutboundFields.join(', ')}] (+ operationId, policyVersion, consentGranted)`
              : 'No personal inputs received by server'}
          </div>
        </div>
      </div>

      <div className="boundary-connector" aria-hidden="true">
        <ArrowDown size={14} strokeWidth={1.5} />
      </div>

      <div className="boundary-box">
        <div className="boundary-title">
          <span>Trust boundary — User device (browser reconstruction)</span>
          <StatusBadge tone={decision && !isBlocked && !isOfflineDeferred ? 'accent' : 'neutral'} mono>
            {isLocal
              ? 'Local only'
              : usedNetwork
                ? 'On-device merge'
                : 'Idle'}
          </StatusBadge>
        </div>

        <div
          className={`flow-node ${
            decision && !isBlocked && !isOfflineDeferred ? 'flow-node--active' : ''
          }`}
        >
          <div className="flow-node__title">5. Browser Reconstruction</div>
          <div className="flow-node__meta">
            {isLocal
              ? 'Local result rendered directly on device'
              : usedNetwork
                ? 'Merged server catalog/coefficients with local context inside browser'
                : 'Awaiting execution'}
          </div>
        </div>
      </div>
    </div>
  );
}
