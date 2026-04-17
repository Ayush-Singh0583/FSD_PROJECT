import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Announcements() {
  const { isStaff, isVolunteer } = useAuth();
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [list, setList] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/events');
      setEvents(data.events || []);
      if (data.events?.[0]) setEventId(data.events[0]._id);
    })();
  }, []);

  useEffect(() => {
    if (!eventId) return;
    (async () => {
      const { data } = await api.get('/announcements', { params: { event: eventId } });
      setList(data.announcements || []);
    })();
  }, [eventId]);

  const post = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.post('/announcements', { event: eventId, title, body });
      setTitle('');
      setBody('');
      const { data } = await api.get('/announcements', { params: { event: eventId } });
      setList(data.announcements || []);
      setMsg('Announcement posted!');
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="page-enter">
      <h1 className="page-title">Announcements</h1>
      <p className="page-sub">Broadcast schedule changes and updates to participants.</p>
      {err && <div className="alert alert-error">{err}</div>}
      {msg && <div className="msg-success">{msg}</div>}

      <div className="panel">
        <label>
          Event
          <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {events.map((e) => (
              <option key={e._id} value={e._id}>
                {e.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {(isStaff || isVolunteer) && (
        <form className="panel" onSubmit={post}>
          <h3 style={{ marginTop: 0 }}>New announcement</h3>
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Schedule update" />
          </label>
          <label>
            Body
            <textarea value={body} onChange={(e) => setBody(e.target.value)} required placeholder="Write your announcement…" />
          </label>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Post announcement
          </button>
        </form>
      )}

      <div className="panel">
        {list.map((a, i) => (
          <article key={a._id} className="announcement-item" style={{ animationDelay: `${0.04 * i}s` }}>
            <h3>{a.title}</h3>
            <div className="announcement-meta">{new Date(a.createdAt).toLocaleString()}</div>
            <p className="announcement-body">{a.body}</p>
          </article>
        ))}
        {list.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📢</div>
            <p>No announcements.</p>
          </div>
        )}
      </div>
    </div>
  );
}
