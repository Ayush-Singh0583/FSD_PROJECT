import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [participants, setParticipants] = useState([]);
  const [rows, setRows] = useState([]);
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
      const p = await api.get('/participants', { params: { event: eventId } });
      setParticipants(p.data.participants || []);
      const a = await api.get('/attendance', { params: { event: eventId } });
      setRows(a.data.attendance || []);
    })();
  }, [eventId]);

  const mark = async (targetUserId, present) => {
    setMsg('');
    await api.post('/attendance', { event: eventId, user: targetUserId, present });
    const a = await api.get('/attendance', { params: { event: eventId } });
    setRows(a.data.attendance || []);
    setMsg(`Attendance marked: ${present ? 'Present' : 'Absent'}`);
  };

  const canMark = ['admin', 'organizer', 'volunteer'].includes(user?.role);

  // Build a set of user IDs who are marked present
  const presentSet = new Set(rows.filter((r) => r.present).map((r) => r.user?._id || r.user));

  return (
    <div className="page-enter">
      <h1 className="page-title">Attendance</h1>
      <p className="page-sub">Mark presence for events and sessions (summary feeds reports).</p>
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

      {canMark && (
        <div className="panel">
          <h3 style={{ marginTop: 0 }}>Participants</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th style={{ width: 180 }}>Mark</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p) => {
                  const uid = p.user?._id || p.user;
                  const isPresent = presentSet.has(uid);
                  return (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 500 }}>{p.user?.name}</td>
                      <td>
                        <span
                          className="badge"
                          style={
                            isPresent
                              ? { background: 'rgba(16, 185, 129, 0.12)', color: 'var(--accent2-light)', borderColor: 'rgba(16, 185, 129, 0.2)' }
                              : { background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-light)', borderColor: 'rgba(239, 68, 68, 0.2)' }
                          }
                        >
                          {isPresent ? 'Present' : 'Absent'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={isPresent ? { borderColor: 'var(--accent2)', color: 'var(--accent2-light)' } : {}}
                            onClick={() => mark(uid, true)}
                          >
                            ✓ Present
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={!isPresent ? { borderColor: 'var(--danger)', color: 'var(--danger-light)' } : {}}
                            onClick={() => mark(uid, false)}
                          >
                            ✗ Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {participants.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">◎</div>
              <p>No participants registered.</p>
            </div>
          )}
        </div>
      )}

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>Attendance log</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 500 }}>{r.user?.name}</td>
                  <td>
                    <span
                      className="badge"
                      style={
                        r.present
                          ? { background: 'rgba(16, 185, 129, 0.12)', color: 'var(--accent2-light)' }
                          : { background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-light)' }
                      }
                    >
                      {r.present ? 'Present' : 'Absent'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                    {new Date(r.markedAt || r.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">✓</div>
            <p>No attendance records.</p>
          </div>
        )}
      </div>
    </div>
  );
}
