import { useEffect, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { Button, Panel, StatusBadge } from '@datashadow/design-system';
import { usePrivacy, type SanitizedExecutionRecord } from '../state/PrivacyContext.js';

interface ServerActivityEvent {
  id: string;
  operationId: string;
  executionMode: string;
  policyVersion: string;
  requestBytesUtf8: number;
  responseBytesUtf8: number;
  durationMs: number;
  createdAt: string;
}

export function ActivityPage() {
  const { executionHistory, effectiveOnline } = usePrivacy();
  const [selectedReplay, setSelectedReplay] = useState<SanitizedExecutionRecord | null>(null);
  const [serverEvents, setServerEvents] = useState<ServerActivityEvent[]>([]);
  const [loadingServer, setLoadingServer] = useState(false);

  async function loadServerActivity() {
    if (!effectiveOnline) return;
    setLoadingServer(true);
    try {
      const res = await fetch('/api/v1/activity', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as { events: ServerActivityEvent[] };
        setServerEvents(data.events);
      }
    } finally {
      setLoadingServer(false);
    }
  }

  useEffect(() => {
    void loadServerActivity();
  }, [effectiveOnline]);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sanitized activity and Execution Replay</h1>
          <p className="page-subtitle">
            Replay past session decisions and inspect sanitized server execution metadata. Raw
            personal fields are excluded from both browser replay records and PostgreSQL logs.
          </p>
        </div>
      </div>

      <Panel
        title="Sanitized Execution Replay (current browser session)"
        description="Select any session run to replay its decision timeline and Privacy Receipt without storing personal data."
      >
        {executionHistory.length === 0 ? (
          <div className="ds-notice" role="status">
            <div className="ds-notice__title">No session executions yet</div>
            <div className="ds-notice__body">
              Execute one or more scenarios in the Privacy Lab to inspect and replay sanitized records here.
            </div>
          </div>
        ) : (
          <div className="two-col">
            <div className="table-scroll" tabIndex={0} aria-label="Activity data table">
              <table className="ds-table">
                <thead>
                  <tr>
                    <th>Operation</th>
                    <th>Mode</th>
                    <th>Sent</th>
                    <th>Reduction</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {executionHistory.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div>{item.operationName}</div>
                        <div className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </div>
                      </td>
                      <td>
                        <StatusBadge
                          tone={
                            item.decision.selectedMode === 'BLOCKED'
                              ? 'danger'
                              : item.decision.selectedMode === 'LOCAL'
                                ? 'accent'
                                : 'warning'
                          }
                          mono
                        >
                          {item.decision.selectedMode}
                        </StatusBadge>
                      </td>
                      <td className="mono tabular-nums">{item.transmittedBytes} B</td>
                      <td className="mono tabular-nums">{item.dataReductionPercent}%</td>
                      <td>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedReplay(item)}
                        >
                          Replay
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              {selectedReplay ? (
                <div className="stack-md">
                  <div className="ds-notice ds-notice--accent">
                    <div className="ds-notice__title">
                      Replaying {selectedReplay.operationName} ({selectedReplay.receipt.receiptId})
                    </div>
                    <div className="ds-notice__body">{selectedReplay.resultSummary}</div>
                  </div>
                  <pre className="code-block">
                    {JSON.stringify(selectedReplay.receipt, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="ds-notice">
                  <div className="ds-notice__title">Select a record to replay</div>
                  <div className="ds-notice__body">
                    The sanitized Privacy Receipt and transformation metadata appear here.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title="PostgreSQL sanitized execution metadata"
        description="Server-side operational statistics (byte sizes, latency, mode) containing zero personal inputs."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadServerActivity()}
            disabled={!effectiveOnline || loadingServer}
          >
            <RotateCw size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        }
      >
        {serverEvents.length === 0 ? (
          <div className="ds-notice">
            <div className="ds-notice__title">No remote execution records stored</div>
            <div className="ds-notice__body">
              Local-only computations never reach the server. Run Scenario B or C online to record sanitized remote metadata.
            </div>
          </div>
        ) : (
          <div className="table-scroll" tabIndex={0} aria-label="Activity data table">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Operation</th>
                  <th>Mode</th>
                  <th>Policy</th>
                  <th>Request Bytes</th>
                  <th>Response Bytes</th>
                  <th>Duration</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {serverEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="mono">{ev.operationId}</td>
                    <td className="mono">{ev.executionMode}</td>
                    <td className="mono">{ev.policyVersion}</td>
                    <td className="mono tabular-nums">{ev.requestBytesUtf8} B</td>
                    <td className="mono tabular-nums">{ev.responseBytesUtf8} B</td>
                    <td className="mono tabular-nums">{ev.durationMs} ms</td>
                    <td className="mono" style={{ fontSize: '12px' }}>
                      {new Date(ev.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
