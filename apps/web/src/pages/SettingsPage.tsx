import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Notice, Panel, StatusBadge } from '@datashadow/design-system';
import { usePrivacy } from '../state/PrivacyContext.js';

export function SettingsPage() {
  const {
    theme,
    toggleTheme,
    consent,
    updateConsent,
    clearSessionData,
    clearPublicReferenceCache,
    cachedReference,
    authUser,
    csrfToken,
    setAuthState,
  } = usePrivacy();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function deletePersistentAccount() {
    if (!authUser || !csrfToken) return;
    const res = await fetch('/api/v1/account/data', {
      method: 'DELETE',
      credentials: 'include',
      headers: { 'X-CSRF-Token': csrfToken },
    });
    if (res.ok) {
      setAuthState(null, null);
      setStatusMessage('Persistent account and associated database preferences deleted.');
    } else {
      setStatusMessage('Account deletion failed. Re-authenticate and try again.');
    }
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings and data retention controls</h1>
          <p className="page-subtitle">
            Inspect locally persisted browser keys, manage consent preferences, switch interface
            theme, or erase session and account state.
          </p>
        </div>
      </div>

      {statusMessage && (
        <Notice tone="accent" title="Settings updated">
          {statusMessage}
        </Notice>
      )}

      <div className="two-col">
        <Panel title="Consent & interface preferences">
          <div className="stack-md">
            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowMinimizedRemoteRecommendations}
                onChange={(e) =>
                  void updateConsent({ allowMinimizedRemoteRecommendations: e.target.checked })
                }
              />
              <span>Permit minimized remote recommendations</span>
            </label>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowHybridReferenceLookup}
                onChange={(e) =>
                  void updateConsent({ allowHybridReferenceLookup: e.target.checked })
                }
              />
              <span>Permit hybrid public reference coefficient lookup</span>
            </label>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowSanitizedActivityLogging}
                onChange={(e) =>
                  void updateConsent({ allowSanitizedActivityLogging: e.target.checked })
                }
              />
              <span>Record sanitized execution byte metrics when signed in</span>
            </label>

            <label className="checkbox-chip">
              <input
                type="checkbox"
                checked={consent.allowOfflinePublicCache}
                onChange={(e) =>
                  void updateConsent({ allowOfflinePublicCache: e.target.checked })
                }
              />
              <span>Cache public reference catalog for offline hybrid estimation</span>
            </label>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
              <span>Color theme:</span>
              <Button variant="secondary" size="sm" onClick={toggleTheme}>
                Current: {theme} (switch)
              </Button>
            </div>
          </div>
        </Panel>

        <Panel title="Persisted browser storage & memory controls">
          <div className="stack-md">
            <div className="ds-notice">
              <div className="ds-notice__title">Browser storage inventory</div>
              <div className="ds-notice__body">
                <div>
                  <span className="mono">datashadow_theme_v1</span>: UI theme (<StatusBadge tone="neutral">{theme}</StatusBadge>)
                </div>
                <div style={{ marginTop: '4px' }}>
                  <span className="mono">datashadow_public_ref_cache_v1</span>:{' '}
                  {cachedReference
                    ? `Public reference catalog cached at ${cachedReference.cachedAt}`
                    : 'Empty'}
                </div>
                <div style={{ marginTop: '4px' }}>
                  Synthetic profiles: <strong>never written to localStorage or IndexedDB</strong>.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  clearSessionData();
                  setStatusMessage('In-memory synthetic profile and inspector logs cleared.');
                }}
              >
                <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>Clear session memory</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  clearPublicReferenceCache();
                  setStatusMessage('Cached public reference catalog removed from localStorage.');
                }}
              >
                Clear public reference cache
              </Button>
              {authUser && (
                <Button variant="danger" size="sm" onClick={() => void deletePersistentAccount()}>
                  Delete persistent account
                </Button>
              )}
            </div>

            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Note: Clearing JavaScript state removes active references immediately, but browser
              garbage collection controls exact physical RAM release timing.
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
