import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.js';
import { PrivacyProvider } from './state/PrivacyContext.js';
import { OverviewPage } from './pages/OverviewPage.js';
import { PrivacyLabPage } from './pages/PrivacyLabPage.js';

const ArchitecturePage = lazy(() =>
  import('./pages/ArchitecturePage.js').then((m) => ({ default: m.ArchitecturePage }))
);
const ClassificationsPage = lazy(() =>
  import('./pages/ClassificationsPage.js').then((m) => ({ default: m.ClassificationsPage }))
);
const PoliciesPage = lazy(() =>
  import('./pages/PoliciesPage.js').then((m) => ({ default: m.PoliciesPage }))
);
const ActivityPage = lazy(() =>
  import('./pages/ActivityPage.js').then((m) => ({ default: m.ActivityPage }))
);
const OfflinePage = lazy(() =>
  import('./pages/OfflinePage.js').then((m) => ({ default: m.OfflinePage }))
);
const SecurityPage = lazy(() =>
  import('./pages/SecurityPage.js').then((m) => ({ default: m.SecurityPage }))
);
const DocsPage = lazy(() =>
  import('./pages/DocsPage.js').then((m) => ({ default: m.DocsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage.js').then((m) => ({ default: m.SettingsPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage.js').then((m) => ({ default: m.LoginPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.js').then((m) => ({ default: m.NotFoundPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="ds-panel" role="status" aria-live="polite">
      Loading view...
    </div>
  );
}

export function App() {
  return (
    <PrivacyProvider>
      <BrowserRouter>
        <AppShell>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/lab" element={<PrivacyLabPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="/classifications" element={<ClassificationsPage />} />
              <Route path="/policies" element={<PoliciesPage />} />
              <Route path="/activity" element={<ActivityPage />} />
              <Route path="/offline" element={<OfflinePage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell>
      </BrowserRouter>
    </PrivacyProvider>
  );
}
