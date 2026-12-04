import { useEffect, useState } from 'react';
import { RefreshCw, Trash2, Wifi, WifiOff } from 'lucide-react';
import { Button, Notice, Panel, StatusBadge } from '@datashadow/design-system';
import { executeOperationPipeline } from '../lib/executor.js';
import { getOperationById } from '@datashadow/computation-engine';
import { usePrivacy } from '../state/PrivacyContext.js';

export function OfflinePage() {
  const {
    browserOnline,
    simulatedOffline,
    setSimulatedOffline,
    effectiveOnline,
    revalidationRequired,
    confirmRevalidation,
    cachedReference,
    refreshPublicReferenceCache,
    clearPublicReferenceCache,
    profile,
    classifications,
    baselineBytes,
    activePolicy,
    consent,
  } = usePrivacy();

  const [cacheNames, setCacheNames] = useState<string[]>([]);
  const [offlineTestResult, setOfflineTestResult] = useState<string | null>(null);

  useEffect(() => {
    if ('caches' in window) {
      window.caches
        .keys()
        .then((keys) => setCacheNames(keys))
        .catch(() => setCacheNames([]));
    }
  }, [cachedReference, effectiveOnline]);

  async function verifyOfflineExecution() {
    const localOp = getOperationById('local-eligibility')!;
    const remoteOp = getOperationById('resource-recommendations')!;
    const localRes = await executeOperationPipeline({
      operation: localOp,
      profile,
      classifications,
      baselineBytes,
      policy: activePolicy,
      consent,
      effectiveOnline: false,
      cachedReference,
    });
    const remoteRes = await executeOperationPipeline({
      operation: remoteOp,
      profile,
      classifications,
      baselineBytes,
      policy: activePolicy,
      consent,
      effectiveOnline: false,
      cachedReference,
    });
    setOfflineTestResult(
      `Local eligibility: ${localRes.decision.selectedMode} (${localRes.networkEntry.requestUtf8Bytes} B sent) | Remote recommendations: ${remoteRes.decision.selectedMode} (${remoteRes.outcome.kind})`
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Offline mode and restricted connectivity</h1>
          <p className="page-subtitle">
            DataShadow caches only application assets and public reference catalogs. Authentication
            responses, private computation payloads, and raw personal profiles are never cached.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant={simulatedOffline ? 'primary' : 'secondary'}
            onClick={() => setSimulatedOffline(!simulatedOffline)}
          >
            {simulatedOffline ? (
              <Wifi size={15} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <WifiOff size={15} strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{simulatedOffline ? 'Restore simulated connectivity' : 'Simulate offline mode'}</span>
          </Button>
          <Button variant="secondary" onClick={() => void verifyOfflineExecution()}>
            Run offline verification check
          </Button>
        </div>
      </div>

      {revalidationRequired && (
        <Notice
          tone="warning"
          role="alert"
          title="Connectivity restored — revalidate consent before deferred remote calls"
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span>
              Browser connectivity returned. Confirm active policy and consent prior to any remote request.
            </span>
            <Button variant="secondary" size="sm" onClick={confirmRevalidation}>
              Confirm revalidation
            </Button>
          </div>
        </Notice>
      )}

      {offlineTestResult && (
        <Notice tone="accent" title="Offline execution verification">
          <div className="mono" style={{ fontSize: '12px' }}>{offlineTestResult}</div>
        </Notice>
      )}

      <div className="two-col">
        <Panel title="Connectivity & cache status">
          <div className="stack-md">
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <StatusBadge tone={browserOnline ? 'accent' : 'danger'}>
                navigator.onLine: {String(browserOnline)}
              </StatusBadge>
              <StatusBadge tone={effectiveOnline ? 'accent' : 'warning'}>
                Effective state: {effectiveOnline ? 'Online' : 'Offline'}
              </StatusBadge>
            </div>

            <div>
              <div className="field__label">Service Worker caches</div>
              <div className="code-block" style={{ marginTop: '6px' }}>
                {cacheNames.length > 0 ? cacheNames.join('\n') : 'No Service Worker caches active yet (available in production/HTTPS or localhost build).'}
              </div>
            </div>

            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              First-load limitation: an initial online visit is required before the Service Worker
              installs static assets and public reference coefficients.
            </div>
          </div>
        </Panel>

        <Panel
          title="Cached public reference catalog"
          description="Used as read-only fallback for Hybrid Estimation (Scenario C) when offline."
          actions={
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void refreshPublicReferenceCache()}
                disabled={!effectiveOnline}
              >
                <RefreshCw size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>Refresh cache</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={clearPublicReferenceCache}>
                <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>Clear</span>
              </Button>
            </div>
          }
        >
          {cachedReference ? (
            <div className="stack-md">
              <div className="ds-notice ds-notice--info">
                <div className="ds-notice__title">
                  Cached timestamp: <span className="mono">{cachedReference.cachedAt}</span>
                </div>
                <div className="ds-notice__body">
                  Contains {cachedReference.coefficients.length} public regional coefficients. Stale
                  coefficients may lag behind updated regional benchmarks.
                </div>
              </div>
            </div>
          ) : (
            <div className="ds-notice">
              <div className="ds-notice__title">No public reference cache stored</div>
              <div className="ds-notice__body">
                While offline without cached coefficients, hybrid estimates defer safely rather than
                fabricating server outputs.
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
