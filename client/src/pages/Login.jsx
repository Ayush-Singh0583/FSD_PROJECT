import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, user, loading } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) nav('/', { replace: true });
  }, [user, nav]);

  if (loading) {
    return (
      <div className="auth-page">
        <div className="loading-container">
          <div className="spinner" />
          <span className="loading-text">Loading…</span>
        </div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 48,
            height: 48,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            fontSize: '1.3rem',
            marginBottom: '0.75rem',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)',
          }}>
            ✦
          </div>
        </div>
        <h1 style={{ textAlign: 'center' }}>Welcome back</h1>
        <p style={{ textAlign: 'center' }}>Sign in to your EventSphere account</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@university.edu"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </label>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.7rem 1rem', marginTop: '0.25rem' }}
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Continue'}
          </button>
        </form>
        <div className="auth-divider">or</div>
        <p style={{ marginBottom: 0, textAlign: 'center', fontSize: '0.9rem' }}>
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
