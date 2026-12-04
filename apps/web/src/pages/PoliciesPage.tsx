import { useMemo } from 'react';
import type { SensitivityLevel } from '@datashadow/contracts';
import { OPERATION_REGISTRY } from '@datashadow/computation-engine';
import {
  DEFAULT_PRIVACY_POLICY,
  POLICY_CATALOG,
  evaluateExecutionDecision,
} from '@datashadow/policy-engine';
import { Button, Panel, StatusBadge } from '@datashadow/design-system';
import { usePrivacy } from '../state/PrivacyContext.js';

export function PoliciesPage() {
  const {
    activePolicy,
    setActivePolicy,
    consent,
    updateConsent,
    profile,
    classifications,
    effectiveOnline,
    cachedReference,
  } = usePrivacy();

  const matrix = useMemo(
    () =>
      OPERATION_REGISTRY.map((op) => ({
        op,
        decision: evaluateExecutionDecision({
          operation: op,
          profile,
          classifications,
          policy: activePolicy,
          consent,
          connectivity: effectiveOnline ? 'online' : 'offline',
          hasValidCachedReference: Boolean(cachedReference),
        }),
      })),
    [activePolicy, profile, classifications, consent, effectiveOnline, cachedReference]
  );

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Privacy policies and Interactive Policy Playground</h1>
          <p className="page-subtitle">
            Adjust active policy rules and user consent switches to observe real-time execution
            decisions across all registered operations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {POLICY_CATALOG.map((preset) => (
            <Button
              key={preset.id}
              variant={activePolicy.id === preset.id ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActivePolicy(preset)}
            >
              {preset.name}
            </Button>
          ))}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActivePolicy(DEFAULT_PRIVACY_POLICY)}
          >
            Reset default
          </Button>
        </div>
      </div>

      <div className="two-col">
        <Panel title="Interactive policy controls" description={`Active policy: ${activePolicy.id} (v${activePolicy.version})`}>
          <div className="stack-md">
            <div className="field">
              <label className="field__label" htmlFor="pol-cap">
                Maximum outbound sensitivity level
              </label>
              <select
                id="pol-cap"
                className="field__select"
                value={activePolicy.maxOutboundSensitivity}
                onChange={(e) =>
                  setActivePolicy((p) => ({
                    ...p,
                    maxOutboundSensitivity: e.target.value as SensitivityLevel,
                  }))
                }
              >
                <option value="P0">P0 (Public catalog keys only)</option>
                <option value="P1">P1 (Derived coarse categories permitted)</option>
              </select>
            </div>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={activePolicy.requireExplicitConsentForRemote}
                onChange={(e) =>
                  setActivePolicy((p) => ({
                    ...p,
                    requireExplicitConsentForRemote: e.target.checked,
                  }))
                }
              />
              <span>Require explicit user consent for remote operations</span>
            </label>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={activePolicy.allowCachedReferenceOffline}
                onChange={(e) =>
                  setActivePolicy((p) => ({
                    ...p,
                    allowCachedReferenceOffline: e.target.checked,
                  }))
                }
              />
              <span>Allow cached public reference coefficients when offline</span>
            </label>
          </div>
        </Panel>

        <Panel title="User consent toggles" description="Changes immediately propagate to the Privacy Lab decision engine.">
          <div className="stack-md">
            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowMinimizedRemoteRecommendations}
                onChange={(e) =>
                  void updateConsent({ allowMinimizedRemoteRecommendations: e.target.checked })
                }
              />
              <span>Allow minimized recommendations lookup (age band, broad region, interests)</span>
            </label>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowHybridReferenceLookup}
                onChange={(e) =>
                  void updateConsent({ allowHybridReferenceLookup: e.target.checked })
                }
              />
              <span>Allow hybrid public reference coefficient lookup (category, broad region)</span>
            </label>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowOfflinePublicCache}
                onChange={(e) =>
                  void updateConsent({ allowOfflinePublicCache: e.target.checked })
                }
              />
              <span>Allow offline caching of public reference coefficients</span>
            </label>
          </div>
        </Panel>
      </div>

      <Panel title="Live decision matrix across registered operations">
        <div className="table-scroll" tabIndex={0} aria-label="Live decision matrix table">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Operation</th>
                <th>Class</th>
                <th>Selected mode</th>
                <th>Approved outbound</th>
                <th>Decision reason</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map(({ op, decision }) => (
                <tr key={op.id}>
                  <td>
                    <strong>{op.name}</strong>
                    <div className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {op.id}
                    </div>
                  </td>
                  <td className="mono">{op.operationClass}</td>
                  <td>
                    <StatusBadge
                      tone={
                        decision.selectedMode === 'BLOCKED'
                          ? 'danger'
                          : decision.selectedMode === 'LOCAL'
                            ? 'accent'
                            : 'warning'
                      }
                      mono
                    >
                      {decision.selectedMode}
                    </StatusBadge>
                  </td>
                  <td className="mono" style={{ fontSize: '12px' }}>
                    {decision.approvedOutboundFields.length > 0
                      ? decision.approvedOutboundFields.join(', ')
                      : 'none (0 B)'}
                  </td>
                  <td style={{ fontSize: '12px' }}>{decision.decisionReason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
