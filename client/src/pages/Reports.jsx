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

  return (
    <div className="page-enter">
      <h1 className="page-title">Reports &amp; analytics</h1>
      <p className="page-sub">High-level engagement and operations metrics.</p>

      <div className="panel">
        <label>
          Filter by event (optional)
          <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {events.map((e) => (
              <option key={e._id} value={e._id}>
                {e.title}
              </option>
            ))}
          </select>
        </label>
      </div>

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
          <h3>Attendance %</h3>
          <div className="value">{stats.attendancePercentage}%</div>
        </div>
        <div className="stat-card">
          <h3>Feedback responses</h3>
          <div className="value">{stats.feedbackCount}</div>
        </div>
        <div className="stat-card">
          <h3>Avg. overall rating</h3>
          <div className="value">{stats.averageOverallRating}</div>
        </div>
      </div>
    </div>
  );
}
