import type { NetworkInspectorEntry } from '@datashadow/contracts';
import { Panel, StatusBadge } from '@datashadow/design-system';

interface NetworkInspectorPanelProps {
  entries: NetworkInspectorEntry[];
}

export function NetworkInspectorPanel({ entries }: NetworkInspectorPanelProps) {
  return (
    <Panel
      title="Network and Privacy Inspector"
      description="Observes instrumented DataShadow computation events (local worker, blocked, deferred, and HTTPS API requests). Does not intercept OS-level or third-party browser extension traffic."
    >
      <div className="ds-notice ds-notice--info" style={{ marginBottom: '12px' }}>
        <div className="ds-notice__title">Independent verification with browser DevTools</div>
        <div className="ds-notice__body">
          Open DevTools (F12) &gt; Network tab &gt; filter by <span className="mono">/api/v1/compute</span>.
          Local-only runs emit zero requests; minimized remote and hybrid runs contain only P0/P1 allowlisted fields.
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="ds-notice" role="status">
          <div className="ds-notice__title">No computation events recorded in this session</div>
          <div className="ds-notice__body">
            Select an operation in the Privacy Lab and click Run computation to inspect payloads and byte metrics.
          </div>
        </div>
      ) : (
        <div className="stack-md">
          <div className="table-scroll" tabIndex={0} aria-label="Network and privacy inspector table">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Route / Target</th>
                  <th>Status</th>
                  <th>Req Bytes</th>
                  <th>Resp Bytes</th>
                  <th>Duration</th>
                  <th>Policy</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="mono">{entry.method}</td>
                    <td className="mono">{entry.route}</td>
                    <td>
                      <StatusBadge
                        tone={
                          entry.status === 'BLOCKED'
                            ? 'danger'
                            : entry.status === 'OFFLINE_DEFERRED'
                              ? 'warning'
                              : entry.method === 'LOCAL_WORKER'
                                ? 'accent'
                                : 'info'
                        }
                        mono
                      >
                        {String(entry.status)}
                      </StatusBadge>
                    </td>
                    <td className="mono tabular-nums">{entry.requestUtf8Bytes} B</td>
                    <td className="mono tabular-nums">{entry.responseUtf8Bytes} B</td>
                    <td className="mono tabular-nums">{entry.durationMs.toFixed(1)} ms</td>
                    <td className="mono">{entry.policyId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {entries[0] && (
            <div className="two-col">
              <div>
                <div className="field__label" style={{ marginBottom: '6px' }}>
                  Latest outbound payload (redacted / allowlisted)
                </div>
                <pre className="code-block">
                  {entries[0].requestBody
                    ? JSON.stringify(entries[0].requestBody, null, 2)
                    : 'null (0 B transmitted to server)'}
                </pre>
              </div>
              <div>
                <div className="field__label" style={{ marginBottom: '6px' }}>
                  Field disposition & transformations
                </div>
                <div className="code-block">
                  <div>
                    <strong>Approved outbound:</strong>{' '}
                    {entries[0].approvedFields.length > 0
                      ? entries[0].approvedFields.join(', ')
                      : 'none'}
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <strong>Retained / removed ({entries[0].removedFields.length}):</strong>{' '}
                    {entries[0].removedFields.join(', ')}
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <strong>Transformations:</strong> {entries[0].transformationSummary}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}
