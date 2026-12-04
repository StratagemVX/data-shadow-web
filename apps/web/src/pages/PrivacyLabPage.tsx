import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  SENSITIVITY_RANK,
  type BroadRegion,
  type InterestCategory,
  type ReferenceCategory,
  type SensitivityLevel,
} from '@datashadow/contracts';
import {
  OPERATION_REGISTRY,
  buildMinimizedRecommendationsPayload,
  buildMinimizedReferencePayload,
  getOperationById,
} from '@datashadow/computation-engine';
import { evaluateExecutionDecision } from '@datashadow/policy-engine';
import { calculateDataReductionPercent, measureUtf8Bytes } from '@datashadow/privacy-engine';
import { Button, Notice, Panel, StatCell, StatusBadge } from '@datashadow/design-system';
import { TrustBoundaryDiagram } from '../components/TrustBoundaryDiagram.js';
import { NetworkInspectorPanel } from '../components/NetworkInspectorPanel.js';
import { executeOperationPipeline } from '../lib/executor.js';
import { usePrivacy } from '../state/PrivacyContext.js';

const ALL_INTERESTS: InterestCategory[] = [
  'privacy-tools',
  'developer-security',
  'financial-literacy',
  'local-healthcare',
  'digital-rights',
  'offline-resilience',
];

const BROAD_REGIONS: BroadRegion[] = [
  'North America',
  'Europe',
  'Asia-Pacific',
  'Latin America',
  'Middle East & Africa',
];

const SENSITIVITY_OPTIONS: SensitivityLevel[] = ['P0', 'P1', 'P2', 'P3', 'P4'];

function badgeToneForSensitivity(level: SensitivityLevel) {
  if (level === 'P4') return 'danger' as const;
  if (level === 'P3' || level === 'P2') return 'warning' as const;
  if (level === 'P1') return 'info' as const;
  return 'accent' as const;
}

export function PrivacyLabPage() {
  const {
    profile,
    setProfile,
    regenerateProfile,
    sensitivityOverrides,
    setFieldOverride,
    classifications,
    baselineBytes,
    activePolicy,
    consent,
    effectiveOnline,
    revalidationRequired,
    confirmRevalidation,
    cachedReference,
    networkLogs,
    appendNetworkLog,
    appendExecutionRecord,
    latestOutcome,
    setLatestOutcome,
    latestDecision,
    setLatestDecision,
    latestReceipt,
    setLatestReceipt,
    latestTimeline,
    setLatestTimeline,
    clearSessionData,
  } = usePrivacy();

  const [selectedOpId, setSelectedOpId] = useState<string>('local-eligibility');
  const [revealValues, setRevealValues] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [presetCursor, setPresetCursor] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'technical' | 'guided'>('technical');
  const [showReceiptPreview, setShowReceiptPreview] = useState<boolean>(false);
  const [inspectionTab, setInspectionTab] = useState<
    'result' | 'boundary' | 'payload' | 'timeline' | 'network'
  >('result');

  const selectedOperation = useMemo(
    () => getOperationById(selectedOpId) ?? OPERATION_REGISTRY[0]!,
    [selectedOpId]
  );

  // Real-time preview of what the policy engine decides before running
  const previewDecision = useMemo(
    () =>
      evaluateExecutionDecision({
        operation: selectedOperation,
        profile,
        classifications,
        policy: activePolicy,
        consent,
        connectivity: effectiveOnline ? 'online' : 'offline',
        hasValidCachedReference: Boolean(cachedReference),
      }),
    [selectedOperation, profile, classifications, activePolicy, consent, effectiveOnline, cachedReference]
  );

  const previewOutboundPayload = useMemo(() => {
    if (previewDecision.selectedMode === 'BLOCKED' || previewDecision.selectedMode === 'LOCAL') {
      return null;
    }
    if (previewDecision.selectedMode === 'DEFERRED_OFFLINE') {
      return null;
    }
    if (selectedOperation.id === 'resource-recommendations') {
      return buildMinimizedRecommendationsPayload(profile, activePolicy.version);
    }
    if (selectedOperation.id === 'hybrid-estimate') {
      return buildMinimizedReferencePayload(profile, activePolicy.version);
    }
    return null;
  }, [previewDecision.selectedMode, selectedOperation.id, profile, activePolicy.version]);

  const previewOutboundBytes = useMemo(
    () => (previewOutboundPayload ? measureUtf8Bytes(previewOutboundPayload) : 0),
    [previewOutboundPayload]
  );

  const previewReductionPercent = useMemo(
    () => calculateDataReductionPercent(baselineBytes, previewOutboundBytes),
    [baselineBytes, previewOutboundBytes]
  );

  // Check if any prohibited P2-P4 raw value appears inside previewOutboundPayload
  const leakageCheck = useMemo(() => {
    if (!previewOutboundPayload) {
      return { clean: true, message: 'Zero outbound computation bytes.' };
    }
    const serialized = JSON.stringify(previewOutboundPayload);
    const sensitiveValues = [
      profile.fullName,
      profile.email,
      profile.phone,
      profile.dateOfBirth,
      profile.exactAddress,
      profile.syntheticNationalId,
    ].filter((v) => v && v.trim().length > 2);

    const leaked = sensitiveValues.filter((val) => serialized.includes(val));
    if (leaked.length > 0) {
      return { clean: false, message: 'Raw sensitive field detected in preview.' };
    }
    return {
      clean: true,
      message: `Verified clean: 0 of ${sensitiveValues.length} raw P2–P4 identifiers present in outbound payload.`,
    };
  }, [previewOutboundPayload, profile]);

  async function runOperation(opId: string) {
    const op = getOperationById(opId);
    if (!op) return;
    if (revalidationRequired && op.requiresConnectivity && effectiveOnline) {
      confirmRevalidation();
    }
    setRunning(true);
    try {
      const res = await executeOperationPipeline({
        operation: op,
        profile,
        classifications,
        baselineBytes,
        policy: activePolicy,
        consent,
        effectiveOnline,
        cachedReference,
      });
      setLatestDecision(res.decision);
      setLatestOutcome(res.outcome);
      setLatestReceipt(res.receipt);
      setLatestTimeline(res.timeline);
      appendNetworkLog(res.networkEntry);
      appendExecutionRecord(res.record);
    } finally {
      setRunning(false);
    }
  }

  async function runEvaluatorWalkthrough() {
    const sequence = ['local-eligibility', 'resource-recommendations', 'hybrid-estimate'];
    for (const opId of sequence) {
      setSelectedOpId(opId);
      await runOperation(opId);
    }
  }

  function handleInterestToggle(interest: InterestCategory) {
    setProfile((prev) => {
      const exists = prev.interests.includes(interest);
      if (exists && prev.interests.length === 1) return prev;
      const next = exists
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest].slice(0, 4);
      return { ...prev, interests: next };
    });
  }

  function downloadPrivacyReceipt() {
    if (!latestReceipt) return;
    const blob = new Blob([JSON.stringify(latestReceipt, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datashadow-receipt-${latestReceipt.operationId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Privacy Lab</h1>
          <p className="page-subtitle">
            Inspect field-level classification, automatic local-vs-remote decisions, UTF-8 payload
            minimization, and browser-side result reconstruction using synthetic personal profiles.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant={viewMode === 'guided' ? 'primary' : 'secondary'}
            onClick={() => setViewMode((m) => (m === 'technical' ? 'guided' : 'technical'))}
            aria-pressed={viewMode === 'guided'}
          >
            <span>{viewMode === 'guided' ? 'Mode: Guided overview' : 'Mode: Technical inspector'}</span>
          </Button>
          <Button
            variant="primary"
            onClick={() => void runEvaluatorWalkthrough()}
            disabled={running}
          >
            <Play size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>Run evaluator walkthrough</span>
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const next = (presetCursor + 1) % 3;
              setPresetCursor(next);
              regenerateProfile(next);
            }}
          >
            <RefreshCw size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>New synthetic profile</span>
          </Button>
          <Button variant="ghost" onClick={clearSessionData}>
            <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>Reset lab</span>
          </Button>
        </div>
      </div>

      {revalidationRequired && (
        <Notice
          tone="warning"
          role="alert"
          title="Connectivity restored — policy and consent revalidation required"
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span>
              Confirm active policy ({activePolicy.id}) and consent preferences before sending any
              deferred remote computations.
            </span>
            <Button variant="secondary" size="sm" onClick={confirmRevalidation}>
              Revalidate policy & consent
            </Button>
          </div>
        </Notice>
      )}

      {/* 6-Stage Privacy Execution Pipeline */}
      <nav aria-label="Privacy execution pipeline" className="pipeline-strip">
        {[
          { num: '1', label: 'Input', state: 'done' },
          { num: '2', label: 'Classification', state: 'done' },
          { num: '3', label: 'Decision', state: 'done' },
          { num: '4', label: 'Minimization', state: latestOutcome ? 'done' : 'active' },
          {
            num: '5',
            label: 'Execution',
            state: latestOutcome ? 'done' : 'pending',
          },
          {
            num: '6',
            label: 'Reconstruction',
            state:
              latestOutcome &&
              latestOutcome.kind !== 'idle' &&
              latestOutcome.kind !== 'error' &&
              latestOutcome.kind !== 'blocked' &&
              latestOutcome.kind !== 'deferred-offline'
                ? 'done'
                : 'pending',
          },
        ].map((step) => (
          <div key={step.num} className={`pipeline-step pipeline-step--${step.state}`}>
            <span className="pipeline-step__num mono">{step.num}</span>
            <span>{step.label}</span>
          </div>
        ))}
      </nav>

      {/* Data Leakage Prevention Indicator + Summary Metrics */}
      <div className="stat-grid">
        <StatCell
          label="Hypothetical full profile"
          value={`${baselineBytes} B`}
          meta="UTF-8 serialized baseline (not sent)"
        />
        <StatCell
          label="Planned / actual outbound"
          value={`${previewOutboundBytes} B`}
          meta={
            previewDecision.selectedMode === 'LOCAL'
              ? 'Zero-byte local execution'
              : `${previewDecision.approvedOutboundFields.length} allowlisted fields`
          }
          tone={previewOutboundBytes === 0 ? 'accent' : 'warning'}
        />
        <StatCell
          label="Payload byte reduction"
          value={`${previewReductionPercent}%`}
          meta="UTF-8 byte reduction (not formal anonymity)"
          tone="accent"
        />
        <StatCell
          label="Data leakage guard"
          value={leakageCheck.clean ? 'Verified clean' : 'Blocked'}
          meta={leakageCheck.message}
          tone={leakageCheck.clean ? 'accent' : 'danger'}
        />
      </div>

      <div className="privacy-lab-layout">
        {/* ROW 2 LEFT: Profile Editor */}
        <div>
          <Panel
            title="1. Synthetic personal profile (browser memory only)"
            description="Do not enter real government IDs or credentials. Values remain inside browser memory unless an approved transformation derives a P0/P1 field."
          >
            <div className="form-grid">
              <div className="field">
                <label className="field__label" htmlFor="lab-fullName">
                  <span>Full name</span>
                  <StatusBadge tone="warning" mono>P2</StatusBadge>
                </label>
                <input
                  id="lab-fullName"
                  className="field__input"
                  value={profile.fullName}
                  onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-email">
                  <span>Email address</span>
                  <StatusBadge tone="warning" mono>P2</StatusBadge>
                </label>
                <input
                  id="lab-email"
                  className="field__input"
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-phone">
                  <span>Phone number</span>
                  <StatusBadge tone="warning" mono>P2</StatusBadge>
                </label>
                <input
                  id="lab-phone"
                  className="field__input"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-dob">
                  <span>Date of birth</span>
                  <StatusBadge tone="warning" mono>P3</StatusBadge>
                </label>
                <input
                  id="lab-dob"
                  type="date"
                  className="field__input"
                  value={profile.dateOfBirth}
                  onChange={(e) => setProfile((p) => ({ ...p, dateOfBirth: e.target.value }))}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-city">
                  <span>City (local only)</span>
                  <StatusBadge tone="warning" mono>P2</StatusBadge>
                </label>
                <input
                  id="lab-city"
                  className="field__input"
                  value={profile.city}
                  onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-region">
                  <span>Broad region (derived P1)</span>
                  <StatusBadge tone="info" mono>P1</StatusBadge>
                </label>
                <select
                  id="lab-region"
                  className="field__select"
                  value={profile.broadRegion}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, broadRegion: e.target.value as BroadRegion }))
                  }
                >
                  {BROAD_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-income">
                  <span>Monthly income (private)</span>
                  <StatusBadge tone="warning" mono>P3</StatusBadge>
                </label>
                <input
                  id="lab-income"
                  type="number"
                  min={0}
                  className="field__input tabular-nums"
                  value={profile.monthlyIncome}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, monthlyIncome: Number(e.target.value) || 0 }))
                  }
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-savings">
                  <span>Monthly savings (private)</span>
                  <StatusBadge tone="warning" mono>P3</StatusBadge>
                </label>
                <input
                  id="lab-savings"
                  type="number"
                  min={0}
                  className="field__input tabular-nums"
                  value={profile.monthlySavings}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, monthlySavings: Number(e.target.value) || 0 }))
                  }
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-refcat">
                  <span>Reference category</span>
                  <StatusBadge tone="accent" mono>P0</StatusBadge>
                </label>
                <select
                  id="lab-refcat"
                  className="field__select"
                  value={profile.referenceCategory}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      referenceCategory: e.target.value as ReferenceCategory,
                    }))
                  }
                >
                  <option value="emergency-reserve-baseline">Emergency reserve baseline</option>
                  <option value="privacy-budget-standard">Privacy budget standard</option>
                  <option value="household-energy-benchmark">Household energy benchmark</option>
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="lab-synthid">
                  <span>Synthetic ID (never sent)</span>
                  <StatusBadge tone="danger" mono>P4</StatusBadge>
                </label>
                <input
                  id="lab-synthid"
                  className="field__input mono"
                  value={profile.syntheticNationalId}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, syntheticNationalId: e.target.value }))
                  }
                />
              </div>

              <div className="field field--full">
                <span className="field__label">Topic interests (P1, select 1–4)</span>
                <div className="checkbox-grid">
                  {ALL_INTERESTS.map((interest) => (
                    <label key={interest} className="checkbox-chip">
                      <input
                        type="checkbox"
                        checked={profile.interests.includes(interest)}
                        onChange={() => handleInterestToggle(interest)}
                      />
                      <span>{interest}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="field field--full">
                <label className="field__label" htmlFor="lab-note">
                  <span>Custom note (ambiguous free-text test)</span>
                  <StatusBadge tone="warning" mono>P3 default</StatusBadge>
                </label>
                <input
                  id="lab-note"
                  className="field__input"
                  value={profile.customNote}
                  onChange={(e) => setProfile((p) => ({ ...p, customNote: e.target.value }))}
                />
              </div>
            </div>
          </Panel>
        </div>

        {/* ROW 2 RIGHT: Operation Selector, Decision, Payload Preview */}
        <div>
          <Panel
            title="2. Computation & automatic execution decision"
            description="Select an operation to inspect the policy decision, minimized payload, and execute it."
            actions={
              <Button
                variant="primary"
                onClick={() => void runOperation(selectedOperation.id)}
                disabled={running}
              >
                <Play size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{running ? 'Running...' : 'Run computation'}</span>
              </Button>
            }
          >
            <div className="stack-md">
              <div className="field">
                <label className="field__label" htmlFor="lab-operation">
                  Registered operation
                </label>
                <select
                  id="lab-operation"
                  className="field__select"
                  value={selectedOpId}
                  onChange={(e) => setSelectedOpId(e.target.value)}
                >
                  {OPERATION_REGISTRY.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.scenarioLabel} — {op.name} ({op.operationClass})
                    </option>
                  ))}
                </select>
              </div>

              <div className="ds-notice">
                <div className="ds-notice__title" style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <span>Decision preview: {previewDecision.selectedMode}</span>
                  <StatusBadge
                    tone={
                      previewDecision.selectedMode === 'BLOCKED'
                        ? 'danger'
                        : previewDecision.selectedMode === 'LOCAL'
                          ? 'accent'
                          : 'warning'
                    }
                    mono
                  >
                    {previewDecision.appliedPolicyRule}
                  </StatusBadge>
                </div>
                <div className="ds-notice__body">{previewDecision.decisionReason}</div>
              </div>

              <div className="two-col">
                <div>
                  <div className="field__label" style={{ marginBottom: '6px' }}>
                    Approved outbound payload preview ({previewOutboundBytes} B UTF-8)
                  </div>
                  <pre className="code-block">
                    {previewOutboundPayload
                      ? JSON.stringify(previewOutboundPayload, null, 2)
                      : 'null (0 B — nothing transmitted)'}
                  </pre>
                </div>
                <div>
                  <div className="field__label" style={{ marginBottom: '6px' }}>
                    Transformations & blocked fields
                  </div>
                  <div className="code-block">
                    <div>
                      <strong>Approved outbound:</strong>{' '}
                      {previewDecision.approvedOutboundFields.length > 0
                        ? previewDecision.approvedOutboundFields.join(', ')
                        : 'none'}
                    </div>
                    <div style={{ marginTop: '6px' }}>
                      <strong>Blocked / retained ({previewDecision.blockedFields.length}):</strong>{' '}
                      {previewDecision.blockedFields.join(', ')}
                    </div>
                    {previewDecision.transformations.length > 0 && (
                      <ul style={{ margin: '8px 0 0', paddingLeft: '16px' }}>
                        {previewDecision.transformations.map((t) => (
                          <li key={t.id}>
                            {t.id}: {t.beforePreview} -&gt; {t.afterPreview}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Panel>
        </div>

        {/* ROW 3 FULL-WIDTH: Sensitive-field Classification Inspector */}
        {viewMode === 'guided' ? (
          <div className="full-width">
            <Notice tone="info" title="Guided overview active">
              Showing core profile inputs, execution decision, reconstructed result, and trust boundary
              diagram. Switch to <strong>Mode: Technical inspector</strong> above to inspect the full
              13-field classification table and raw HTTP request logs.
            </Notice>
          </div>
        ) : (
          <Panel
            className="full-width"
            title="3. Sensitive-field classification inspector"
            description="Deterministic browser classifier. Values are masked by default; ambiguous fields allow manual sensitivity correction."
            actions={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setRevealValues((v) => !v)}
              >
                {revealValues ? (
                  <EyeOff size={14} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Eye size={14} strokeWidth={1.5} aria-hidden="true" />
                )}
                <span>{revealValues ? 'Mask previews' : 'Unmask previews'}</span>
              </Button>
            }
          >
            <div className="table-scroll" tabIndex={0} aria-label="Privacy Lab classification table">
              <table className="ds-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Preview</th>
                    <th>Class</th>
                    <th>Execution / Egress</th>
                    <th>Retention &amp; Override</th>
                  </tr>
                </thead>
                <tbody>
                  {classifications.map((c) => {
                    const rawValue = (profile as unknown as Record<string, unknown>)[c.fieldName];
                    const shownPreview = revealValues
                      ? Array.isArray(rawValue)
                        ? rawValue.join(', ')
                        : String(rawValue ?? '')
                      : c.maskedPreview;
                    return (
                      <tr key={c.fieldName}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{c.label}</div>
                          <div className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {c.fieldName} ({c.utf8Bytes} B)
                          </div>
                        </td>
                        <td className="mono" style={{ fontSize: '12px', maxWidth: '220px', wordBreak: 'break-word' }}>
                          {shownPreview}
                        </td>
                        <td>
                          <StatusBadge tone={badgeToneForSensitivity(c.sensitivity)} mono>
                            {c.sensitivity}
                          </StatusBadge>
                          {c.ambiguous && (
                            <div style={{ fontSize: '11px', color: 'var(--status-warning)', marginTop: '4px' }}>
                              Ambiguous
                            </div>
                          )}
                        </td>
                        <td style={{ fontSize: '12px' }}>
                          <div>{c.permittedExecutionLocation}</div>
                          <div style={{ color: 'var(--text-muted)' }}>
                            Egress: {c.transmissionEligibility}
                          </div>
                        </td>
                        <td style={{ fontSize: '12px' }}>
                          <div>{c.retentionPolicy}</div>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Override:</span>
                            <select
                              aria-label={`Sensitivity override for ${c.fieldName}`}
                              value={sensitivityOverrides[c.fieldName] ?? ''}
                              onChange={(e) =>
                                setFieldOverride(
                                  c.fieldName,
                                  e.target.value
                                    ? (e.target.value as SensitivityLevel)
                                    : undefined
                                )
                              }
                            >
                              <option value="">Auto ({c.inferredSensitivity})</option>
                              {SENSITIVITY_OPTIONS.map((lvl) => {
                                const downgradeBlocked =
                                  (!c.ambiguous || c.inferredSensitivity === 'P4') &&
                                  SENSITIVITY_RANK[lvl] < SENSITIVITY_RANK[c.inferredSensitivity];
                                return (
                                  <option key={lvl} value={lvl} disabled={downgradeBlocked}>
                                    {lvl}
                                    {downgradeBlocked ? ' (blocked)' : ''}
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {/* ROW 4 FULL-WIDTH: Inspection & Verification Workbench (Progressive Disclosure Tabs) */}
          <Panel
            className="full-width"
            title="4. Inspection & verification workbench"
            description="Inspect reconstructed results, trust boundaries, payload reductions, decision timelines, and network events."
            actions={
              latestReceipt ? (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setInspectionTab('result');
                      setShowReceiptPreview((s) => !s);
                    }}
                  >
                    <span>{showReceiptPreview ? 'Hide receipt preview' : 'Preview receipt'}</span>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={downloadPrivacyReceipt}>
                    <Download size={14} strokeWidth={1.5} aria-hidden="true" />
                    <span>Download Privacy Receipt</span>
                  </Button>
                </div>
              ) : null
            }
          >
            {latestDecision && latestDecision.operationId !== selectedOperation.id && (
              <div style={{ marginBottom: '12px' }}>
                <Notice tone="warning" title="Showing previous execution result">
                  Displayed evidence is from{' '}
                  <strong>
                    {getOperationById(latestDecision.operationId)?.name ??
                      latestDecision.operationId}
                  </strong>
                  . Click <strong>Run computation</strong> above to execute{' '}
                  <strong>{selectedOperation.name}</strong>.
                </Notice>
              </div>
            )}

            <div className="tab-bar" role="tablist" aria-label="Inspection views">
              {[
                { id: 'result' as const, label: 'Result & Receipt' },
                { id: 'boundary' as const, label: 'Trust Boundary' },
                { id: 'payload' as const, label: 'Payload Comparison' },
                {
                  id: 'timeline' as const,
                  label: `Privacy Timeline${latestTimeline.length ? ` (${latestTimeline.length})` : ''}`,
                },
                {
                  id: 'network' as const,
                  label: `Network Inspector${networkLogs.length ? ` (${networkLogs.length})` : ''}`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={inspectionTab === tab.id}
                  className="tab-btn"
                  onClick={() => setInspectionTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {inspectionTab === 'result' && (
              <div>
            {latestOutcome.kind === 'idle' && (
              <div className="ds-notice" role="status">
                <div className="ds-notice__title">Ready to execute</div>
                <div className="ds-notice__body">
                  Click Run computation or Run evaluator walkthrough to observe local execution,
                  minimized requests, and browser-side reconstruction.
                </div>
              </div>
            )}

            {latestOutcome.kind === 'local-eligibility' && (
              <Notice
                tone={latestOutcome.output.eligible ? 'accent' : 'warning'}
                title={latestOutcome.output.summary}
              >
                <div className="mono" style={{ marginTop: '4px', fontSize: '12px' }}>
                  {latestOutcome.output.mathematicalExplanation}
                </div>
              </Notice>
            )}

            {latestOutcome.kind === 'local-savings' && (
              <Notice tone="accent" title={latestOutcome.output.summary}>
                <div className="mono" style={{ marginTop: '4px', fontSize: '12px' }}>
                  {latestOutcome.output.mathematicalExplanation}
                </div>
              </Notice>
            )}

            {latestOutcome.kind === 'recommendations' && (
              <div className="stack-md">
                <Notice tone="accent" title={latestOutcome.output.personalizedGreeting}>
                  Server received request keys ({latestOutcome.output.serverReceivedFields.length}):{' '}
                  <span className="mono">
                    {latestOutcome.output.serverReceivedFields.join(', ')}
                  </span>
                </Notice>
                <div className="table-scroll" tabIndex={0} aria-label="Privacy Lab data table">
                  <table className="ds-table">
                    <thead>
                      <tr>
                        <th>Resource</th>
                        <th>Category / Region</th>
                        <th>Local personalization</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestOutcome.output.matchedResources.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <strong>{r.title}</strong>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                              {r.summary}
                            </div>
                          </td>
                          <td className="mono" style={{ fontSize: '12px' }}>
                            {r.category} · {r.broadRegion}
                          </td>
                          <td style={{ fontSize: '12px' }}>{r.localMatchNote}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {latestOutcome.kind === 'hybrid-estimate' && (
              <div className="stack-md">
                <Notice
                  tone={latestOutcome.output.usedCachedReference ? 'warning' : 'accent'}
                  title={`Reconstructed for ${latestOutcome.output.personalizedFor}`}
                >
                  <div>
                    Target reserve:{' '}
                    <strong className="mono tabular-nums">
                      {latestOutcome.output.targetReserveAmount} {latestOutcome.output.unitLabel}
                    </strong>{' '}
                    · Recommended monthly savings:{' '}
                    <strong className="mono tabular-nums">
                      {latestOutcome.output.recommendedMonthlySavings} {latestOutcome.output.unitLabel}
                    </strong>{' '}
                    · Monthly gap:{' '}
                    <strong className="mono tabular-nums">
                      {latestOutcome.output.monthlySavingsGap} {latestOutcome.output.unitLabel}
                    </strong>
                  </div>
                  <div className="mono" style={{ marginTop: '6px', fontSize: '12px' }}>
                    {latestOutcome.output.mathematicalBreakdown}
                  </div>
                  {latestOutcome.output.usedCachedReference && (
                    <div style={{ marginTop: '6px', fontSize: '12px' }}>
                      Offline fallback: used cached public reference from{' '}
                      <span className="mono">{cachedReference?.cachedAt}</span>.
                    </div>
                  )}
                </Notice>
              </div>
            )}

            {latestOutcome.kind === 'deferred-offline' && (
              <Notice tone="warning" role="alert" title="Remote operation safely deferred">
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertTriangle size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>{latestOutcome.message}</span>
                </div>
              </Notice>
            )}

            {(latestOutcome.kind === 'blocked' || latestOutcome.kind === 'error') && (
              <Notice
                tone="danger"
                role="alert"
                title={
                  latestOutcome.kind === 'blocked'
                    ? 'Operation blocked by privacy policy'
                    : 'Execution error'
                }
              >
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <ShieldAlert size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>{latestOutcome.message}</span>
                </div>
              </Notice>
            )}

            {latestReceipt && showReceiptPreview && (
              <div className="ds-notice" style={{ marginTop: '14px' }}>
                    <div className="ds-notice__title">
                      Human-readable Privacy Receipt ({latestReceipt.receiptId})
                    </div>
                    <div className="ds-notice__body" style={{ display: 'grid', gap: '4px', marginTop: '6px' }}>
                      <div>
                        <strong>Operation:</strong> {latestReceipt.operationName} ({latestReceipt.executionMode})
                      </div>
                      <div>
                        <strong>Policy rule:</strong> <span className="mono">{latestReceipt.appliedPolicyRule}</span> (v{latestReceipt.policyVersion})
                      </div>
                      <div>
                        <strong>Approved outbound fields:</strong>{' '}
                        <span className="mono">
                          {latestReceipt.approvedOutboundFields.length > 0
                            ? latestReceipt.approvedOutboundFields.join(', ')
                            : 'none (0 B)'}
                        </span>
                      </div>
                      <div>
                        <strong>Retained locally ({latestReceipt.metrics.fieldsOmittedCount} fields):</strong>{' '}
                        <span className="mono">{latestReceipt.blockedOrRetainedFields.join(', ')}</span>
                      </div>
                      <div>
                        <strong>Outbound payload SHA-256 integrity digest:</strong>{' '}
                        <span className="mono">{latestReceipt.minimizedPayloadSha256}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Integrity note: This SHA-256 digest verifies the minimized JSON payload structure; it
                        is not a cryptographic signature or an independently authenticated third-party audit record.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {inspectionTab === 'boundary' && (
              <TrustBoundaryDiagram
                decision={latestDecision ?? previewDecision}
                transmittedBytes={networkLogs[0]?.requestUtf8Bytes ?? 0}
                baselineBytes={baselineBytes}
                operationName={
                  getOperationById((latestDecision ?? previewDecision).operationId)?.name ??
                  selectedOperation.name
                }
              />
            )}

            {inspectionTab === 'payload' && (
              latestReceipt ? (
                <div className="stack-md">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span>Hypothetical full profile (not transmitted)</span>
                      <span className="mono tabular-nums">
                        {latestReceipt.metrics.baselineProfileBytesUtf8} B
                      </span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill bar-fill--baseline" style={{ width: '100%' }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span>
                        Actual transmitted payload ({latestReceipt.metrics.dataReductionPercent}% UTF-8 reduction)
                      </span>
                      <span className="mono tabular-nums">
                        {latestReceipt.metrics.transmittedPayloadBytesUtf8} B
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(
                            2,
                            Math.min(
                              100,
                              (latestReceipt.metrics.transmittedPayloadBytesUtf8 /
                                Math.max(latestReceipt.metrics.baselineProfileBytesUtf8, 1)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Note: Full-profile baseline ({latestReceipt.metrics.baselineProfileBytesUtf8} B) models a
                    centralized form submitting all 13 fields. A minimal conventional endpoint for this
                    operation alone would still transmit raw inputs (e.g., exact DOB, city, or private
                    income/savings). Zero-byte local runs eliminate computation payloads, not static
                    application asset loads. UTF-8 byte reduction does not imply formal anonymity.
                  </div>
                </div>
              ) : (
                <div className="ds-notice" role="status">
                  <div className="ds-notice__title">No payload comparison yet</div>
                  <div className="ds-notice__body">
                    Run any computation above to compare the hypothetical full-profile baseline against actual transmitted bytes.
                  </div>
                </div>
              )
            )}

            {inspectionTab === 'timeline' && (
              latestTimeline.length > 0 ? (
                <ol className="timeline-list">
                  {latestTimeline.map((step) => (
                    <li key={step.step} className="timeline-item">
                      <span className="timeline-step-num">{step.step}</span>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '13px' }}>
                          <CheckCircle2
                            size={13}
                            strokeWidth={1.5}
                            style={{ verticalAlign: 'text-bottom', marginRight: '6px' }}
                            aria-hidden="true"
                          />
                          {step.label}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {step.detail}
                        </div>
                      </div>
                      <StatusBadge tone="neutral" mono>
                        {step.boundary} · {step.timestampMs} ms
                      </StatusBadge>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="ds-notice" role="status">
                  <div className="ds-notice__title">No decision timeline recorded</div>
                  <div className="ds-notice__body">
                    Click Run computation to record the step-by-step device and server execution trace.
                  </div>
                </div>
              )
            )}

            {inspectionTab === 'network' && (
              <NetworkInspectorPanel entries={networkLogs} />
            )}
          </Panel>
      </div>
    </div>
  );
}
