import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, isStaff } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (isStaff) {
          const { data } = await api.get('/dashboard/stats');
          if (!cancelled) setStats(data.stats);
        }
        const ev = await api.get('/events');
        const ids = (ev.data.events || []).slice(0, 3).map((e) => e._id);
        const lists = await Promise.all(
          ids.map((id) => api.get('/announcements', { params: { event: id } }).catch(() => ({ data: { announcements: [] } })))
        );
        const merged = lists.flatMap((l) => l.data.announcements || []);
        if (!cancelled) setAnnouncements(merged.slice(0, 8));
      } catch (e) {
        if (!cancelled) setErr(e.response?.data?.message || 'Could not load dashboard');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isStaff]);

  return (
    <div className="page-enter">
      <h1 className="page-title">Welcome{user?.name ? `, ${user.name}` : ''} 👋</h1>
      <p className="page-sub">Central hub for hackathons, fests, workshops, and conferences — no payments, just coordination.</p>
      {err && <div className="alert alert-error">{err}</div>}

      {isStaff && stats && (
        <div className="card-grid">
          <div className="stat-card">
            <h3>Events</h3>
            <div className="value">{stats.totalEvents}</div>
          </div>
          <div className="stat-card">
            <h3>Participants</h3>
            <div className="value">{stats.totalParticipants}</div>
          </div>
          <div className="stat-card">
            <h3>Submissions</h3>
            <div className="value">{stats.totalSubmissions}</div>
          </div>
          <div className="stat-card">
            <h3>Attendance rate</h3>
            <div className="value">{stats.attendancePercentage}%</div>
          </div>
        </div>
      )}

      {!isStaff && (
        <div className="panel">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Browse <Link to="/events">published events</Link>, join as a participant, and track announcements here.
          </p>
        </div>
      )}

      <div className="panel">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ opacity: 0.6 }}>◇</span> Recent announcements
        </h2>
        {announcements.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📢</div>
            <p>No announcements yet.</p>
          </div>
        )}
        {announcements.length > 0 && (
          <div>
            {announcements.map((a, i) => (
              <article
                key={a._id}
                className="announcement-item"
                style={{ animationDelay: `${0.05 * i}s` }}
              >
                <h3>{a.title}</h3>
                <div className="announcement-meta">
                  {new Date(a.createdAt).toLocaleString()}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
