import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setOrganization(user.organization || '');
    setPhone(user.phone || '');
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    setSaving(true);
    try {
      await api.put('/users/me', { name, organization, phone });
      await refresh();
      setMsg('Profile saved successfully!');
    } catch (err) {
      setMsg('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-enter">
      <h1 className="page-title">Profile</h1>
      <p className="page-sub">Update your contact details</p>
      <div className="panel" style={{ maxWidth: 480 }}>
        {msg && <div className="msg-success">{msg}</div>}

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1.5rem',
          paddingBottom: '1.25rem',
          borderBottom: '1px solid var(--border)',
        }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem',
              fontWeight: 700,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1.05rem' }}>{user?.name}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{user?.email}</div>
            <span className="badge" style={{ marginTop: '0.35rem', textTransform: 'capitalize' }}>{user?.role}</span>
          </div>
        </div>

        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
          </label>
          <label>
            Organization
            <input value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="University / Company" />
          </label>
          <label>
            Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
          </label>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.25rem' }} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
