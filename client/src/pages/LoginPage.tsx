import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { email: 'alice@ajaia.com', name: 'Alice Chen', role: 'Owner' },
  { email: 'bob@ajaia.com', name: 'Bob Martinez', role: 'Collaborator' },
  { email: 'carol@ajaia.com', name: 'Carol Williams', role: 'Collaborator' },
];

const FEATURES = [
  'Rich-text editing with auto-save',
  'Import .txt and .md files',
  'Share documents with teammates',
  'Owned vs shared document views',
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('alice@ajaia.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="brand-content">
          <div className="brand-logo">
            <span className="logo-icon">A</span>
            <span>Ajaia Docs</span>
          </div>
          <h1 className="brand-headline">Write together,<br />ship faster.</h1>
          <p className="brand-desc">
            A lightweight collaborative editor for creating, importing, and sharing documents with your team.
          </p>
          <ul className="brand-features">
            {FEATURES.map((f) => (
              <li key={f}>
                <span className="feature-check">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="login-panel">
        <div className="login-card">
          <div className="login-header">
            <h2>Welcome back</h2>
            <p className="login-subtitle">Sign in to your workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                autoFocus
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>
            {error && <div className="error-banner">{error}</div>}
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="demo-accounts">
            <p className="demo-label">Quick demo — password: <code>password123</code></p>
            <div className="demo-list">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className={`demo-btn ${email === acc.email ? 'demo-btn-active' : ''}`}
                  onClick={() => setEmail(acc.email)}
                >
                  <span className="demo-avatar">{acc.name[0]}</span>
                  <span className="demo-info">
                    <span className="demo-name">{acc.name}</span>
                    <span className="demo-role">{acc.role}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
