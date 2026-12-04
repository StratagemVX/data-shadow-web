import { Link } from 'react-router-dom';
import { Panel } from '@datashadow/design-system';

export function NotFoundPage() {
  return (
    <div className="stack-lg" style={{ maxWidth: '640px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Page not found</h1>
          <p className="page-subtitle">
            The requested route does not exist in this DataShadow Web console.
          </p>
        </div>
      </div>

      <Panel title="Available destinations">
        <div className="stack-md">
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Return to the architecture overview or open the Privacy Lab to inspect local
            classification and data minimization.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link to="/lab" className="ds-btn ds-btn--primary ds-btn--md">
              Open Privacy Lab
            </Link>
            <Link to="/" className="ds-btn ds-btn--secondary ds-btn--md">
              Return to Overview
            </Link>
          </div>
        </div>
      </Panel>
    </div>
  );
}
