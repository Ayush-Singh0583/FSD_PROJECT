import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParticipantTable from '../components/ParticipantTable';

export default function Participants() {
  const { user, isStaff } = useAuth();
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [registering, setRegistering] = useState(false);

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
      const { data } = await api.get('/participants', { params: { event: eventId } });
      setRows(data.participants || []);
    })();
  }, [eventId]);

  const registerSelf = async () => {
    setMsg('');
    setErr('');
    setRegistering(true);
    try {
      await api.post('/participants', { event: eventId });
      const { data } = await api.get('/participants', { params: { event: eventId } });
      setRows(data.participants || []);
      setMsg('Successfully registered!');
    } catch (e) {
      setErr(e.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const onUpdate = async (id, body) => {
    try {
      await api.put(`/participants/${id}`, body);
      const { data } = await api.get('/participants', { params: { event: eventId } });
      setRows(data.participants || []);
    } catch (e) {
      setErr(e.response?.data?.message || 'Update failed');
    }
  };

  const selectedEvent = events.find((e) => e._id === eventId);

  return (
    <div className="page-enter">
      <h1 className="page-title">Participants</h1>
      <p className="page-sub">Registration list and status by event.</p>
      {err && <div className="alert alert-error">{err}</div>}
      {msg && <div className="msg-success">{msg}</div>}

      <div className="panel" style={{ maxWidth: 420 }}>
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
        {selectedEvent && (
          <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`badge ${selectedEvent.status === 'published' ? 'badge-published' : 'badge-draft'}`}>
              {selectedEvent.status}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
              {rows.length} participant{rows.length !== 1 ? 's' : ''} registered
            </span>
          </div>
        )}
        {user?.role === 'participant' && (
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: '0.85rem', width: '100%' }}
            onClick={registerSelf}
            disabled={registering}
          >
            {registering ? 'Registering…' : 'Register for this event'}
          </button>
        )}
      </div>

      <div className="panel">
        <h3 className="panel-title">
          <span className="panel-title-icon">◎</span> Registered Participants
        </h3>
        <ParticipantTable rows={rows} onUpdate={onUpdate} canEdit={isStaff} />
        {rows.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">◎</div>
            <p>No participants registered yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
