import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/events');
      setEvents(data.events || []);
      if (data.events?.[0]) setEventId(data.events[0]._id);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/dashboard/stats', { params: eventId ? { eventId } : {} });
        setStats(data.stats);
      } catch {
        setStats(null);
      }
    })();
  }, [eventId]);

  if (!stats) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <span className="loading-text">Loading reports…</span>
      </div>
    );
  }

  const metrics = [
    {
      label: 'Total Events',
      value: stats.totalEvents,
      icon: '◆',
      color: 'var(--accent-light)',
      bg: 'rgba(99, 102, 241, 0.08)',
    },
    {
      label: 'Participants',
      value: stats.totalParticipants,
      icon: '◎',
      color: 'var(--accent2-light)',
      bg: 'rgba(16, 185, 129, 0.08)',
    },
    {
      label: 'Submissions',
      value: stats.totalSubmissions,
      icon: '▲',
      color: 'var(--accent3-light)',
      bg: 'rgba(245, 158, 11, 0.08)',
    },
    {
      label: 'Feedback Responses',
      value: stats.feedbackCount,
      icon: '◐',
      color: 'var(--pink-light)',
      bg: 'rgba(236, 72, 153, 0.08)',
    },
  ];

  const attendPct = Math.min(100, Math.max(0, stats.attendancePercentage || 0));
  const avgRating = stats.averageOverallRating || 0;
  const ratingPct = Math.min(100, (avgRating / 5) * 100);

  return (
    <div className="page-enter">
      <h1 className="page-title">Reports & Analytics</h1>
      <p className="page-sub">High-level engagement and operations metrics across your events.</p>

      <div className="panel" style={{ maxWidth: 360 }}>
        <label>
          Filter by event
          <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {events.map((e) => (
              <option key={e._id} value={e._id}>
                {e.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Metric Cards */}
      <div className="section-header">
        <div className="section-icon">📊</div>
        Key Metrics
      </div>
      <div className="card-grid">
        {metrics.map((m, i) => (
          <div key={i} className="stat-card" style={{ animationDelay: `${0.08 * i}s` }}>
            <div
              className="stat-card-icon"
              style={{ background: m.bg, color: m.color }}
            >
              {m.icon}
            </div>
            <h3>{m.label}</h3>
            <div className="value">{m.value}</div>
          </div>
        ))}
      </div>

      {/* Progress Indicators */}
      <div className="section-header">
        <div className="section-icon">📈</div>
        Performance
      </div>
      <div className="metric-grid">
        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="progress-label">
            <span>Attendance Rate</span>
            <span className="progress-value">{attendPct}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${attendPct}%` }} />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.6rem' }}>
            Based on total marked attendance vs registered participants.
          </p>
        </div>

        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="progress-label">
            <span>Avg. Overall Rating</span>
            <span className="progress-value">{avgRating} / 5</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{
                width: `${ratingPct}%`,
                background: 'linear-gradient(90deg, var(--accent3), var(--accent3-light))',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.6rem' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                style={{
                  fontSize: '1rem',
                  color: n <= Math.round(avgRating) ? 'var(--accent3-light)' : 'var(--surface3)',
                }}
              >
                ★
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
