import { useMemo, useState } from 'react';
import { SENSITIVITY_CATALOG, type SensitivityLevel } from '@datashadow/contracts';
import { classifyField } from '@datashadow/privacy-engine';
import { Panel, StatusBadge } from '@datashadow/design-system';

export function ClassificationsPage() {
  const [testFieldName, setTestFieldName] = useState('customAttribute');
  const [testFieldValue, setTestFieldValue] = useState('example.user@synthetic.invalid');

  const liveResult = useMemo(
    () => classifyField(testFieldName, testFieldValue),
    [testFieldName, testFieldValue]
  );

  const levels = Object.keys(SENSITIVITY_CATALOG) as SensitivityLevel[];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sensitive-data classification explorer</h1>
          <p className="page-subtitle">
            Every field enters the browser through a deterministic five-tier taxonomy (P0–P4).
            Unknown fields default restrictively to P3 so unvetted inputs cannot leak silently.
          </p>
        </div>
      </div>

      <Panel title="Taxonomy specification (P0–P4)">
        <div className="table-scroll" tabIndex={0} aria-label="Taxonomy specification table">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Level</th>
                <th>Category</th>
                <th>Execution rule</th>
                <th>Egress eligibility</th>
                <th>Retention policy</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((lvl) => {
                const item = SENSITIVITY_CATALOG[lvl];
                return (
                  <tr key={lvl}>
                    <td>
                      <StatusBadge
                        tone={
                          lvl === 'P4'
                            ? 'danger'
                            : lvl === 'P3' || lvl === 'P2'
                              ? 'warning'
                              : lvl === 'P1'
                                ? 'info'
                                : 'accent'
                        }
                        mono
                      >
                        {lvl}
                      </StatusBadge>
                    </td>
                    <td>
                      <strong>{item.label}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {item.description}
                      </div>
                    </td>
                    <td className="mono">{item.defaultExecutionLocation}</td>
                    <td className="mono">{item.defaultTransmissionEligibility}</td>
                    <td style={{ fontSize: '12px' }}>{item.retentionPolicy}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Live deterministic field classifier tester"
        description="Test how field names, value patterns, and unknown attributes are classified locally."
      >
        <div className="two-col">
          <div className="stack-md">
            <div className="field">
              <label className="field__label" htmlFor="cls-name">
                Field name
              </label>
              <input
                id="cls-name"
                className="field__input mono"
                value={testFieldName}
                onChange={(e) => setTestFieldName(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="cls-val">
                Synthetic sample value
              </label>
              <input
                id="cls-val"
                className="field__input mono"
                value={testFieldValue}
                onChange={(e) => setTestFieldValue(e.target.value)}
              />
            </div>
          </div>

          <pre className="code-block">{JSON.stringify(liveResult, null, 2)}</pre>
        </div>
      </Panel>
    </div>
  );
}
