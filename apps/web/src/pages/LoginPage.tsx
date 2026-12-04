import { useState, type FormEvent } from 'react';
import { Button, Notice, Panel } from '@datashadow/design-system';
import { usePrivacy } from '../state/PrivacyContext.js';

export function LoginPage() {
  const { authUser, setAuthState, refreshAuth } = usePrivacy();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: { id: string; username: string };
        csrfToken?: string;
        message?: string;
      };
      if (!res.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }
      if (data.user) {
        setAuthState(data.user, data.csrfToken ?? null);
        await refreshAuth();
        setMessage(
          mode === 'register'
            ? `Account "${data.user.username}" created.`
            : `Signed in as "${data.user.username}".`
        );
        setPassword('');
      }
    } catch {
      setError('Network error while contacting authentication service.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    setAuthState(null, null);
    setMessage('Session revoked and cookie cleared.');
  }

  return (
    <div className="stack-lg" style={{ maxWidth: '640px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Optional account authentication</h1>
          <p className="page-subtitle">
            All Privacy Lab scenarios run without an account. Sign in only if you want to persist
            consent preferences in PostgreSQL across sessions.
          </p>
        </div>
      </div>

      {error && (
        <Notice tone="danger" role="alert" title="Authentication error">
          {error}
        </Notice>
      )}
      {message && (
        <Notice tone="accent" title="Account status">
          {message}
        </Notice>
      )}

      {authUser ? (
        <Panel title="Active session">
          <div className="stack-md">
            <div>
              Signed in as <strong className="mono">{authUser.username}</strong> (ID:{' '}
              <span className="mono">{authUser.id}</span>)
            </div>
            <div>
              <Button variant="secondary" onClick={() => void handleLogout()}>
                Sign out and revoke session
              </Button>
            </div>
          </div>
        </Panel>
      ) : (
        <Panel
          title={mode === 'login' ? 'Sign in with pseudonymous username' : 'Create optional account'}
          actions={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'register' : 'login'));
                setError(null);
              }}
            >
              {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
            </Button>
          }
        >
          <form className="stack-md" onSubmit={(e) => void handleSubmit(e)}>
            <div className="field">
              <label className="field__label" htmlFor="auth-username">
                Username (no email required)
              </label>
              <input
                id="auth-username"
                className="field__input"
                autoComplete="username"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="auth-password">
                Password (minimum 8 characters)
              </label>
              <input
                id="auth-password"
                type="password"
                className="field__input"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting
                  ? 'Submitting...'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
              </Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
