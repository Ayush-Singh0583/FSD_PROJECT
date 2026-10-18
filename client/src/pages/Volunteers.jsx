import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Volunteers() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [eventId, setEventId] = useState('');
  const [volunteerId, setVolunteerId] = useState('');
  const [title, setTitle] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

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
        const { data } = await api.get('/users');
        setUsers(data.users || []);
        if (data.users?.[0]) setVolunteerId(data.users[0]._id);
      } catch {
        setUsers([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (!eventId) return;
    (async () => {
      const { data } = await api.get('/volunteers/assignments', { params: { event: eventId } });
      setRows(data.assignments || []);
    })();
  }, [eventId]);

  const assign = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.post('/volunteers/assignments', {
        event: eventId,
        volunteer: volunteerId,
        title,
        responsibilities: responsibilities.split('\n').filter(Boolean),
      });
      setTitle('');
      setResponsibilities('');
      const { data } = await api.get('/volunteers/assignments', { params: { event: eventId } });
      setRows(data.assignments || []);
      setMsg('Assignment created!');
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed');
    }
  };

  const statusStyle = (status) => {
    if (status === 'completed') return 'badge-published';
    if (status === 'in_progress') return 'badge-info';
    return 'badge-draft';
  };

  const completedCount = rows.filter((r) => r.status === 'completed').length;
  const completionPct = rows.length > 0 ? Math.round((completedCount / rows.length) * 100) : 0;

  return (
    <div className="page-enter">
      <h1 className="page-title">Volunteer Coordination</h1>
      <p className="page-sub">Assign responsibilities and track execution tasks.</p>
      {err && <div className="alert alert-error">{err}</div>}
      {msg && <div className="msg-success">{msg}</div>}

      <div className="panel" style={{ maxWidth: 360 }}>
        <label>
          Event
          <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {events.map((ev) => (
              <option key={ev._id} value={ev._id}>
                {ev.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Task Completion Summary */}
      {rows.length > 0 && (
        <div className="panel" style={{ maxWidth: 360 }}>
          <div className="progress-label">
            <span>Tasks Completed</span>
            <span className="progress-value">{completedCount}/{rows.length} ({completionPct}%)</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{
                width: `${completionPct}%`,
                background: 'linear-gradient(90deg, var(--accent2), var(--accent2-light))',
              }}
            />
          </div>
        </div>
      )}

      {['admin', 'organizer'].includes(user?.role) && users.length > 0 && (
        <form className="panel" onSubmit={assign}>
          <h3 className="panel-title">
            <span className="panel-title-icon">➕</span> New Assignment
          </h3>
          <div className="form-grid">
            <label>
              Volunteer user
              <select value={volunteerId} onChange={(e) => setVolunteerId(e.target.value)}>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Role title
              <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Stage coordinator" />
            </label>
          </div>
          <label style={{ marginTop: '0.75rem' }}>
            Responsibilities (one per line)
            <textarea value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} placeholder={"Manage stage setup\nCoordinate speakers"} />
          </label>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
            Assign
          </button>
        </form>
      )}

      <div className="panel">
        <h3 className="panel-title">
          <span className="panel-title-icon">◑</span> Assignments
          {rows.length > 0 && (
            <span className="badge" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
              {rows.length} total
            </span>
          )}
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Title</th>
                <th>Status</th>
                <th>Tasks</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 500 }}>{r.volunteer?.name}</td>
                  <td>{r.title}</td>
                  <td>
                    <span className={`badge ${statusStyle(r.status)}`}>{r.status}</span>
                  </td>
                  <td style={{ maxWidth: 260, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {(r.responsibilities || []).length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        {r.responsibilities.map((resp, i) => (
                          <span key={i} style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                            <span style={{ color: 'var(--accent2)', fontSize: '0.6rem' }}>●</span>
                            {resp}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: 'var(--muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">◑</div>
            <p>No assignments yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
