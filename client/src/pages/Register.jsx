import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, user, loading } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    organization: '',
    phone: '',
  });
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
      await register(form);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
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
            background: 'linear-gradient(135deg, var(--accent2), var(--accent))',
            fontSize: '1.3rem',
            marginBottom: '0.75rem',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
          }}>
            ✦
          </div>
        </div>
        <h1 style={{ textAlign: 'center' }}>Create account</h1>
        <p style={{ textAlign: 'center' }}>Join EventSphere — new accounts start as participants</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit}>
          <label>
            Full name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              placeholder="John Doe"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              placeholder="you@university.edu"
            />
          </label>
          <label>
            Password (min 6)
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={6}
              required
              placeholder="••••••••"
            />
          </label>
          <label>
            Organization
            <input
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              placeholder="University / Company (optional)"
            />
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210 (optional)"
            />
          </label>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.7rem 1rem', marginTop: '0.25rem' }}
            disabled={submitting}
          >
            {submitting ? 'Creating account…' : 'Register'}
          </button>
        </form>
        <div className="auth-divider">or</div>
        <p style={{ marginBottom: 0, textAlign: 'center', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
