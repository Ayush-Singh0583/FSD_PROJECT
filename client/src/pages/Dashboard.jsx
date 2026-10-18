import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user, isStaff } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [publishedEvents, setPublishedEvents] = useState([]);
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
        const allEvents = ev.data.events || [];

        /* Participant: show published events with details */
        if (!isStaff && !cancelled) {
          setPublishedEvents(allEvents);
        }

        const ids = allEvents.slice(0, 3).map((e) => e._id);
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

  const fmtDate = (d) =>
    new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const categoryLabel = (c) => (c || '').replace(/_/g, ' ');

  const STAT_CARDS = stats
    ? [
        { label: 'Total Events', value: stats.totalEvents, icon: '◆', variant: '' },
        { label: 'Participants', value: stats.totalParticipants, icon: '◎', variant: 'stat-card--accent2' },
        { label: 'Submissions', value: stats.totalSubmissions, icon: '▲', variant: 'stat-card--accent3' },
        { label: 'Attendance Rate', value: `${stats.attendancePercentage}%`, icon: '✓', variant: 'stat-card--pink' },
      ]
    : [];

  return (
    <div className="page-enter">
      {/* ── Hero Section ── */}
      <div className="hero-section">
        <div className="hero-greeting">
          <span className="greeting-dot" />
          {getGreeting()}
        </div>
        <h1 className="hero-title">
          Welcome back{user?.name ? `, ${user.name}` : ''} 👋
        </h1>
        <p className="hero-sub">
          Central hub for hackathons, fests, workshops, and conferences — no payments, just coordination.
        </p>
        <div className="quick-actions">
          <Link to="/events" className="quick-action-btn">
            <span className="qa-icon">◆</span> Browse Events
          </Link>
          <Link to="/calendar" className="quick-action-btn">
            <span className="qa-icon">▦</span> Calendar
          </Link>
          {!isStaff && (
            <Link to="/participants" className="quick-action-btn">
              <span className="qa-icon">◎</span> Register
            </Link>
          )}
          {isStaff && (
            <Link to="/reports" className="quick-action-btn">
              <span className="qa-icon">▤</span> Reports
            </Link>
          )}
        </div>
      </div>

      {err && <div className="alert alert-error">{err}</div>}

      {/* ── Staff Stats ── */}
      {isStaff && stats && (
        <>
          <div className="section-header">
            <div className="section-icon">📊</div>
            Overview
          </div>
          <div className="card-grid">
            {STAT_CARDS.map((s, i) => (
              <div key={i} className={`stat-card ${s.variant}`}>
                <div className="stat-card-icon">{s.icon}</div>
                <h3>{s.label}</h3>
                <div className="value">{s.value}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Participant: Published Events ── */}
      {!isStaff && (
        <>
          <div className="section-header">
            <div className="section-icon">◆</div>
            Published Events
          </div>

          {publishedEvents.length === 0 && (
            <div className="panel">
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <p>No published events available right now.</p>
              </div>
            </div>
          )}

          {publishedEvents.length > 0 && (
            <div className="card-grid">
              {publishedEvents.map((ev, i) => (
                <div
                  key={ev._id}
                  className="event-detail-card"
                  style={{ animationDelay: `${0.05 * i}s` }}
                >
                  <div className="event-detail-header">
                    <span className="badge badge-published" style={{ textTransform: 'capitalize' }}>
                      {categoryLabel(ev.category)}
                    </span>
                  </div>

                  <h3 className="event-detail-title">{ev.title}</h3>

                  {ev.description && (
                    <p className="event-detail-desc">{ev.description}</p>
                  )}

                  <div className="event-detail-meta">
                    <div className="event-detail-meta-item">
                      <span className="event-detail-meta-label">📅 Dates</span>
                      <span>{fmtDate(ev.startDate)} — {fmtDate(ev.endDate)}</span>
                    </div>
                    {ev.venue && (
                      <div className="event-detail-meta-item">
                        <span className="event-detail-meta-label">📍 Venue</span>
                        <span>{ev.venue}</span>
                      </div>
                    )}
                    {ev.onlineLink && (
                      <div className="event-detail-meta-item">
                        <span className="event-detail-meta-label">🔗 Online</span>
                        <a href={ev.onlineLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', wordBreak: 'break-all' }}>
                          {ev.onlineLink}
                        </a>
                      </div>
                    )}
                    {ev.rules && (
                      <div className="event-detail-meta-item">
                        <span className="event-detail-meta-label">📜 Rules</span>
                        <span style={{ whiteSpace: 'pre-wrap' }}>{ev.rules}</span>
                      </div>
                    )}
                  </div>

                  {ev.agenda && ev.agenda.length > 0 && (
                    <div className="event-detail-agenda">
                      <span className="event-detail-meta-label" style={{ marginBottom: '0.4rem', display: 'block' }}>
                        🗓️ Agenda ({ev.agenda.length} session{ev.agenda.length !== 1 ? 's' : ''})
                      </span>
                      {ev.agenda.map((s, si) => (
                        <div key={s._id || si} className="event-agenda-item">
                          <strong>{s.sessionTitle}</strong>
                          {s.speaker && <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}> — {s.speaker}</span>}
                          {s.venue && <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}> @ {s.venue}</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}>
                    <Link to="/participants" className="btn btn-primary" style={{ width: '100%', textAlign: 'center', textDecoration: 'none' }}>
                      Register / View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Announcements ── */}
      <div className="section-header" style={{ marginTop: '0.5rem' }}>
        <div className="section-icon">📢</div>
        Recent Announcements
      </div>
      <div className="panel">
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
