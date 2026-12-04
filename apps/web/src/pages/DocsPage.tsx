import { useMemo, useState } from 'react';
import { classifyProfile, measureUtf8Bytes } from '@datashadow/privacy-engine';
import { Panel, StatusBadge } from '@datashadow/design-system';

const DEFAULT_SDK_INPUT = JSON.stringify(
  {
    referenceCategory: 'privacy-budget-standard',
    broadRegion: 'Europe',
    contactEmail: 'developer@synthetic.invalid',
    apiSecretToken: 'sk-synthetic-demo-token',
    unvettedField: 'sample-value',
  },
  null,
  2
);

export function DocsPage() {
  const [sdkJson, setSdkJson] = useState(DEFAULT_SDK_INPUT);

  const sdkEvaluation = useMemo(() => {
    try {
      const parsed = JSON.parse(sdkJson) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { error: 'Enter a flat JSON object of key/value pairs.', classifications: null, bytes: 0 };
      }
      return {
        error: null,
        classifications: classifyProfile(parsed),
        bytes: measureUtf8Bytes(parsed),
      };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid JSON',
        classifications: null,
        bytes: 0,
      };
    }
  }, [sdkJson]);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Developer documentation and Privacy SDK Playground</h1>
          <p className="page-subtitle">
            Integrate <span className="mono">@datashadow/privacy-engine</span>,{' '}
            <span className="mono">@datashadow/policy-engine</span>, and{' '}
            <span className="mono">@datashadow/computation-engine</span> into browser applications,
            or inspect the Fastify OpenAPI 3.1 specification.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a
            href="/api/v1/openapi.json"
            target="_blank"
            rel="noreferrer"
            className="ds-btn ds-btn--secondary ds-btn--md"
          >
            OpenAPI JSON
          </a>
          <a
            href="/api/v1/docs"
            target="_blank"
            rel="noreferrer"
            className="ds-btn ds-btn--primary ds-btn--md"
          >
            Swagger UI
          </a>
        </div>
      </div>

      <Panel
        title="Privacy SDK Playground"
        description="Edit the JSON object below to test live deterministic field classification using @datashadow/privacy-engine."
      >
        <div className="two-col">
          <div className="field">
            <label className="field__label" htmlFor="sdk-json-input">
              <span>Custom input object</span>
              <StatusBadge tone="neutral" mono>{sdkEvaluation.bytes} B UTF-8</StatusBadge>
            </label>
            <textarea
              id="sdk-json-input"
              className="field__textarea"
              style={{ minHeight: '240px' }}
              value={sdkJson}
              onChange={(e) => setSdkJson(e.target.value)}
            />
          </div>

          <div>
            <div className="field__label" style={{ marginBottom: '6px' }}>
              Classification output
            </div>
            {sdkEvaluation.error ? (
              <div className="ds-notice ds-notice--danger" role="alert">
                <div className="ds-notice__title">Invalid JSON input</div>
                <div className="ds-notice__body">{sdkEvaluation.error}</div>
              </div>
            ) : (
              <pre
                className="code-block"
                style={{ maxHeight: '260px', overflowY: 'auto' }}
                tabIndex={0}
                aria-label="Classification output JSON"
              >
                {JSON.stringify(sdkEvaluation.classifications, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </Panel>

      <Panel title="API endpoints summary">
        <div className="table-scroll" tabIndex={0} aria-label="API endpoints summary table">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Method & Route</th>
                <th>Purpose</th>
                <th>Validation / Auth</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="mono">GET /api/v1/health</td>
                <td>Liveness probe</td>
                <td>Public, no secrets exposed</td>
              </tr>
              <tr>
                <td className="mono">GET /api/v1/operations</td>
                <td>Registered operation catalog</td>
                <td>Public, cacheable</td>
              </tr>
              <tr>
                <td className="mono">GET /api/v1/policies</td>
                <td>Versioned policy rules</td>
                <td>Public, cacheable</td>
              </tr>
              <tr>
                <td className="mono">POST /api/v1/compute/recommendations</td>
                <td>Resource lookup by age band, region, interests</td>
                <td>Zod <span className="mono">.strict()</span>, 16 KB cap, explicit consent required</td>
              </tr>
              <tr>
                <td className="mono">POST /api/v1/compute/reference-values</td>
                <td>Regional reference coefficients for hybrid estimation</td>
                <td>Zod <span className="mono">.strict()</span>, 16 KB cap, no private numbers</td>
              </tr>
              <tr>
                <td className="mono">GET/PATCH/DELETE /api/v1/account/*</td>
                <td>Optional account consent management & erasure</td>
                <td>HttpOnly session cookie + <span className="mono">X-CSRF-Token</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
