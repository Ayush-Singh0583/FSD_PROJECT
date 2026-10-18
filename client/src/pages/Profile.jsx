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

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  return (
    <div className="page-enter">
      <h1 className="page-title">Profile</h1>
      <p className="page-sub">Manage your account details and personal information.</p>

      <div className="panel" style={{ maxWidth: 520 }}>
        {msg && <div className="msg-success">{msg}</div>}

        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div className="profile-info">
            <h3 className="profile-name">{user?.name || 'Unknown'}</h3>
            <p className="profile-email">{user?.email}</p>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
              {joined && (
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                  Joined {joined}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Profile Form */}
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
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.35rem' }} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
