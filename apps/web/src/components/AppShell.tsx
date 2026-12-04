import { useState, type ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Cpu,
  FileCheck,
  FlaskConical,
  Home,
  Layers,
  Lock,
  Menu,
  Moon,
  Scale,
  Settings,
  ShieldCheck,
  Sun,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { Button, StatusBadge } from '@datashadow/design-system';
import { usePrivacy } from '../state/PrivacyContext.js';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/', label: 'Overview', icon: Home },
  { to: '/lab', label: 'Privacy Lab', icon: FlaskConical },
  { to: '/architecture', label: 'Architecture', icon: Layers },
  { to: '/classifications', label: 'Classifications', icon: Cpu },
  { to: '/policies', label: 'Policies', icon: Scale },
];

const OPERATIONS_NAV: NavItem[] = [
  { to: '/activity', label: 'Activity & Replay', icon: Activity },
  { to: '/offline', label: 'Offline Mode', icon: WifiOff },
  { to: '/security', label: 'Security Assurance', icon: ShieldCheck },
  { to: '/docs', label: 'Developer Docs', icon: BookOpen },
  { to: '/settings', label: 'Settings & Data', icon: Settings },
  { to: '/login', label: 'Account', icon: Lock },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const {
    theme,
    toggleTheme,
    effectiveOnline,
    simulatedOffline,
    setSimulatedOffline,
    authUser,
    clearSessionData,
  } = usePrivacy();

  const closeNav = () => setMobileNavOpen(false);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {mobileNavOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={closeNav}
        />
      )}

      <aside
        className={`app-sidebar ${mobileNavOpen ? 'open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="brand-row">
          <span className="brand-mark" aria-hidden="true">
            <FileCheck size={15} strokeWidth={1.75} />
          </span>
          <div>
            <div className="brand-name">DataShadow Web</div>
            <div className="brand-sub">Zero-Trust Console</div>
          </div>
          <button
            type="button"
            className="ds-btn ds-btn--ghost ds-btn--sm mobile-menu-btn"
            style={{ marginLeft: 'auto', color: 'var(--text-on-nav)' }}
            onClick={closeNav}
            aria-label="Close navigation menu"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <nav aria-label="Workspace">
          <div className="nav-section-label">Workspace</div>
          <ul className="nav-list">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={closeNav}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="nav-section-label">Governance & System</div>
          <ul className="nav-list">
            {OPERATIONS_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={closeNav}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div>Browser-first trust boundary</div>
          <div className="mono">Policy v1.0.0</div>
        </div>
      </aside>

      <div className="app-main-wrap">
        <header className="app-topbar">
          <div className="topbar-left">
            <Button
              variant="secondary"
              size="sm"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={16} strokeWidth={1.5} />
              <span>Menu</span>
            </Button>
            <StatusBadge tone={effectiveOnline ? 'accent' : 'warning'}>
              {effectiveOnline ? (
                <Wifi size={14} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <WifiOff size={14} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>
                {effectiveOnline
                  ? 'Connected'
                  : simulatedOffline
                    ? 'Offline (simulated)'
                    : 'Offline (network unavailable)'}
              </span>
            </StatusBadge>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSimulatedOffline(!simulatedOffline)}
              aria-pressed={simulatedOffline}
            >
              {simulatedOffline ? 'Restore connectivity' : 'Simulate offline'}
            </Button>
          </div>

          <div className="topbar-right">
            {authUser && (
              <StatusBadge tone="neutral" mono>
                Account: {authUser.username}
              </StatusBadge>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={clearSessionData}
              title="Clear in-memory profile and inspector logs"
            >
              Clear session memory
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? (
                <Moon size={15} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Sun size={15} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </Button>
          </div>
        </header>

        <main id="main-content" className="app-content" tabIndex={-1}>
          {children}
        </main>

        <footer className="app-footer">
          <div className="app-footer-inner">
            <div>
              DataShadow Web · Browser-first privacy architecture · Synthetic demonstration data only
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Link to="/policies">Privacy policy</Link>
              <Link to="/security">Security assurance</Link>
              <Link to="/docs">Developer docs</Link>
              <span>© 2026 DataShadow Web contributors (MIT License)</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
