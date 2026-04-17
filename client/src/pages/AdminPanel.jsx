import { useEffect, useState } from 'react';
import { api } from '../api/client';

const ROLES = ['admin', 'organizer', 'participant', 'judge', 'volunteer'];

const ROLE_COLORS = {
  admin: { bg: 'rgba(239, 68, 68, 0.12)', color: '#f87171', border: 'rgba(239, 68, 68, 0.25)' },
  organizer: { bg: 'rgba(99, 102, 241, 0.12)', color: '#818cf8', border: 'rgba(99, 102, 241, 0.25)' },
  participant: { bg: 'rgba(16, 185, 129, 0.12)', color: '#34d399', border: 'rgba(16, 185, 129, 0.25)' },
  judge: { bg: 'rgba(245, 158, 11, 0.12)', color: '#fbbf24', border: 'rgba(245, 158, 11, 0.25)' },
  volunteer: { bg: 'rgba(6, 182, 212, 0.12)', color: '#22d3ee', border: 'rgba(6, 182, 212, 0.25)' },
};

export default function AdminPanel() {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  // ─── Load overview ────────────────────────────────────
  useEffect(() => {
    if (tab === 'overview') {
      (async () => {
        try {
          const { data } = await api.get('/admin/overview');
          setOverview(data.overview);
        } catch (e) {
          setErr(e.response?.data?.message || 'Failed to load overview');
        }
      })();
    }
  }, [tab]);

  // ─── Load users ───────────────────────────────────────
  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab, roleFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users || []);
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = (e) => {
    e.preventDefault();
    loadUsers();
  };

  // ─── Load user detail ─────────────────────────────────
  const viewUser = async (userId) => {
    setSelectedUser(userId);
    setUserDetail(null);
    try {
      const { data } = await api.get(`/admin/users/${userId}`);
      setUserDetail(data);
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to load user details');
    }
  };

  // ─── Change role ──────────────────────────────────────
  const changeRole = async (userId, newRole) => {
    setMsg('');
    setErr('');
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      setMsg('Role updated successfully!');
      loadUsers();
      if (userDetail && userDetail.user._id === userId) {
        setUserDetail({ ...userDetail, user: { ...userDetail.user, role: newRole } });
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to update role');
    }
  };

  // ─── Delete user ──────────────────────────────────────
  const deleteUser = async (userId, userName) => {
    if (!confirm(`Delete user "${userName}"? This will also remove their participations, attendance, feedback, and volunteer assignments.`)) return;
    setMsg('');
    setErr('');
    try {
      await api.delete(`/admin/users/${userId}`);
      setMsg('User deleted successfully.');
      setSelectedUser(null);
      setUserDetail(null);
      loadUsers();
    } catch (e) {
      setErr(e.response?.data?.message || 'Delete failed');
    }
  };

  const tabs = [
    { key: 'overview', label: '◉ Overview' },
    { key: 'users', label: '◎ Users' },
  ];

  return (
    <div className="page-enter">
      <h1 className="page-title">Admin Panel</h1>
      <p className="page-sub">Full system access — manage users, roles, and monitor platform activity.</p>
      {err && <div className="alert alert-error">{err}</div>}
      {msg && <div className="msg-success">{msg}</div>}

      {/* Tab bar */}
      <div className="panel" style={{ display: 'flex', gap: '0.35rem', padding: '0.5rem' }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`btn ${tab === t.key ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => { setTab(t.key); setErr(''); setMsg(''); }}
            style={{ fontSize: '0.85rem' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ═══ OVERVIEW TAB ═══════════════════════════════════ */}
      {tab === 'overview' && overview && (
        <>
          <div className="card-grid" style={{ marginTop: '1rem' }}>
            <OverviewCard label="Total Users" value={overview.totalUsers} />
            <OverviewCard label="Events" value={overview.totalEvents} />
            <OverviewCard label="Sub-events" value={overview.totalSubEvents} />
            <OverviewCard label="Participants" value={overview.totalParticipants} />
            <OverviewCard label="Submissions" value={overview.totalSubmissions} />
            <OverviewCard label="Teams" value={overview.totalTeams} />
            <OverviewCard label="Feedback" value={overview.totalFeedback} />
            <OverviewCard label="Announcements" value={overview.totalAnnouncements} />
            <OverviewCard label="Volunteer Tasks" value={overview.totalVolAssignments} />
          </div>

          <div className="panel">
            <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Role breakdown</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {ROLES.map((role) => {
                const count = overview.roleBreakdown[role] || 0;
                const colors = ROLE_COLORS[role] || {};
                return (
                  <div
                    key={role}
                    style={{
                      background: colors.bg,
                      border: `1px solid ${colors.border}`,
                      borderRadius: 'var(--radius)',
                      padding: '0.85rem 1.25rem',
                      minWidth: 120,
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: colors.color }}>{count}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: colors.color, opacity: 0.8 }}>
                      {role}s
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <h3 style={{ marginTop: 0 }}>Attendance summary</h3>
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <div>
                <span style={{ color: 'var(--accent2-light)', fontWeight: 700, fontSize: '1.25rem' }}>
                  {overview.attendancePresent}
                </span>
                <span style={{ color: 'var(--muted)', marginLeft: '0.35rem', fontSize: '0.85rem' }}>Present</span>
              </div>
              <div>
                <span style={{ color: 'var(--danger-light)', fontWeight: 700, fontSize: '1.25rem' }}>
                  {overview.attendanceAbsent}
                </span>
                <span style={{ color: 'var(--muted)', marginLeft: '0.35rem', fontSize: '0.85rem' }}>Absent</span>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'overview' && !overview && (
        <div className="loading-container">
          <div className="spinner" />
          <span className="loading-text">Loading overview…</span>
        </div>
      )}

      {/* ═══ USERS TAB ══════════════════════════════════════ */}
      {tab === 'users' && (
        <>
          {/* Search + filter bar */}
          <form className="panel" onSubmit={searchUsers} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end', marginTop: '1rem' }}>
            <label style={{ flex: 1, minWidth: 200 }}>
              Search
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, or organization…"
              />
            </label>
            <label style={{ minWidth: 140 }}>
              Role filter
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="">All roles</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn btn-primary" style={{ height: 38 }}>
              Search
            </button>
          </form>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {/* User list */}
            <div className="panel" style={{ flex: 2, minWidth: 400 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>Users ({users.length})</h3>
              </div>

              {loading ? (
                <div className="loading-container">
                  <div className="spinner" />
                </div>
              ) : (
                <>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Organization</th>
                          <th>Joined</th>
                          <th style={{ width: 100 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => {
                          const colors = ROLE_COLORS[u.role] || {};
                          return (
                            <tr
                              key={u._id}
                              style={{
                                cursor: 'pointer',
                                background: selectedUser === u._id ? 'rgba(99, 102, 241, 0.06)' : undefined,
                              }}
                              onClick={() => viewUser(u._id)}
                            >
                              <td style={{ fontWeight: 500 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <div
                                    style={{
                                      width: 28,
                                      height: 28,
                                      borderRadius: '50%',
                                      background: `linear-gradient(135deg, ${colors.color || 'var(--accent)'}44, ${colors.color || 'var(--accent)'}22)`,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: '0.7rem',
                                      fontWeight: 700,
                                      color: colors.color || 'var(--accent-light)',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {u.name?.charAt(0)?.toUpperCase()}
                                  </div>
                                  {u.name}
                                </div>
                              </td>
                              <td style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{u.email}</td>
                              <td>
                                <span
                                  className="badge"
                                  style={{
                                    background: colors.bg,
                                    color: colors.color,
                                    borderColor: colors.border,
                                    textTransform: 'capitalize',
                                  }}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{u.organization || '—'}</td>
                              <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                                {new Date(u.createdAt).toLocaleDateString()}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.25rem' }} onClick={(e) => e.stopPropagation()}>
                                  <select
                                    value={u.role}
                                    onChange={(e) => changeRole(u._id, e.target.value)}
                                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.4rem' }}
                                  >
                                    {ROLES.map((r) => (
                                      <option key={r} value={r}>{r}</option>
                                    ))}
                                  </select>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {users.length === 0 && (
                    <div className="empty-state">
                      <div className="empty-state-icon">◎</div>
                      <p>No users found.</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* User detail sidebar */}
            {selectedUser && userDetail && (
              <div className="panel" style={{ flex: 1, minWidth: 300, position: 'sticky', top: '1rem' }}>
                <UserDetailCard
                  detail={userDetail}
                  onClose={() => { setSelectedUser(null); setUserDetail(null); }}
                  onDelete={() => deleteUser(userDetail.user._id, userDetail.user.name)}
                  onRoleChange={(role) => changeRole(userDetail.user._id, role)}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────

function OverviewCard({ label, value }) {
  return (
    <div className="stat-card">
      <h3>{label}</h3>
      <div className="value">{value}</div>
    </div>
  );
}

function UserDetailCard({ detail, onClose, onDelete, onRoleChange }) {
  const { user, participations, teams, submissions, feedbackGiven, volunteerAssignments } = detail;
  const colors = ROLE_COLORS[user.role] || {};

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, fontSize: '1rem' }}>User details</h3>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {/* Avatar + info */}
      <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${colors.color || 'var(--accent)'}88, ${colors.color || 'var(--accent)'}44)`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.3rem',
            fontWeight: 700,
            color: '#fff',
            marginBottom: '0.5rem',
          }}
        >
          {user.name?.charAt(0)?.toUpperCase()}
        </div>
        <div style={{ fontWeight: 600, fontSize: '1.05rem' }}>{user.name}</div>
        <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{user.email}</div>
        <span
          className="badge"
          style={{
            background: colors.bg,
            color: colors.color,
            borderColor: colors.border,
            marginTop: '0.5rem',
            textTransform: 'capitalize',
          }}
        >
          {user.role}
        </span>
      </div>

      {/* Info rows */}
      <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
        <InfoRow label="Organization" value={user.organization || '—'} />
        <InfoRow label="Phone" value={user.phone || '—'} />
        <InfoRow label="Joined" value={new Date(user.createdAt).toLocaleDateString()} />
        <InfoRow label="User ID" value={user._id} mono />
      </div>

      {/* Role management */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ fontSize: '0.75rem' }}>
          Change role
          <select value={user.role} onChange={(e) => onRoleChange(e.target.value)} style={{ marginTop: '0.25rem' }}>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Activity summary */}
      <div style={{
        background: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-sm)',
        padding: '0.85rem',
        marginBottom: '1rem',
      }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', marginBottom: '0.5rem' }}>
          Activity
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.85rem' }}>
          <ActivityStat label="Participations" count={participations?.length || 0} />
          <ActivityStat label="Teams" count={teams?.length || 0} />
          <ActivityStat label="Submissions" count={submissions?.length || 0} />
          <ActivityStat label="Feedback" count={feedbackGiven?.length || 0} />
          <ActivityStat label="Vol. tasks" count={volunteerAssignments?.length || 0} />
        </div>
      </div>

      {/* Participations list */}
      {participations?.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '0.35rem' }}>
            Events participated
          </div>
          {participations.slice(0, 5).map((p) => (
            <div key={p._id} style={{ fontSize: '0.82rem', padding: '0.25rem 0', borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              {p.event?.title}
              <span className="badge" style={{ marginLeft: '0.5rem', fontSize: '0.65rem' }}>{p.registrationStatus}</span>
            </div>
          ))}
          {participations.length > 5 && (
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
              +{participations.length - 5} more
            </div>
          )}
        </div>
      )}

      {/* Delete button */}
      <button type="button" className="btn btn-danger" style={{ width: '100%', marginTop: '0.5rem' }} onClick={onDelete}>
        Delete user
      </button>
    </div>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ color: 'var(--muted)' }}>{label}</span>
      <span style={{
        color: 'var(--text-secondary)',
        fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit',
        fontSize: mono ? '0.72rem' : 'inherit',
        maxWidth: 160,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>{value}</span>
    </div>
  );
}

function ActivityStat({ label, count }) {
  return (
    <div>
      <span style={{ fontWeight: 600, color: 'var(--text)' }}>{count}</span>
      <span style={{ color: 'var(--muted)', marginLeft: '0.3rem' }}>{label}</span>
    </div>
  );
}
