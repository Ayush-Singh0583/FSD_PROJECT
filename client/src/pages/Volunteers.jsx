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

  return (
    <div className="page-enter">
      <h1 className="page-title">Volunteer coordination</h1>
      <p className="page-sub">Assign responsibilities and track execution tasks.</p>
      {err && <div className="alert alert-error">{err}</div>}
      {msg && <div className="msg-success">{msg}</div>}

      <div className="panel">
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

      {['admin', 'organizer'].includes(user?.role) && users.length > 0 && (
        <form className="panel" onSubmit={assign}>
          <h3 style={{ marginTop: 0 }}>New assignment</h3>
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
          <label>
            Responsibilities (one per line)
            <textarea value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} placeholder="Manage stage setup&#10;Coordinate speakers" />
          </label>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Assign
          </button>
        </form>
      )}

      <div className="panel">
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
                    <span className={`badge ${r.status === 'completed' ? 'badge-published' : ''}`}>{r.status}</span>
                  </td>
                  <td style={{ maxWidth: 260, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {(r.responsibilities || []).join('; ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">◑</div>
            <p>No assignments.</p>
          </div>
        )}
      </div>
    </div>
  );
}
