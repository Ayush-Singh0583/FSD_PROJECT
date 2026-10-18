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
  const [search, setSearch] = useState('');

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

  const presentCount = participants.filter((p) => presentSet.has(p.user?._id || p.user)).length;
  const attendPct = participants.length > 0 ? Math.round((presentCount / participants.length) * 100) : 0;

  const filteredParticipants = participants.filter((p) =>
    !search || (p.user?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-enter">
      <h1 className="page-title">Attendance</h1>
      <p className="page-sub">Mark presence for events and sessions — summary feeds into reports.</p>
      {msg && <div className="msg-success">{msg}</div>}

      <div className="panel" style={{ maxWidth: 360 }}>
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

      {/* Attendance Summary */}
      {canMark && participants.length > 0 && (
        <div className="panel" style={{ maxWidth: 360 }}>
          <div className="progress-label">
            <span>Present today</span>
            <span className="progress-value">{presentCount}/{participants.length} ({attendPct}%)</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${attendPct}%` }} />
          </div>
        </div>
      )}

      {canMark && (
        <div className="panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>
              <span className="panel-title-icon">◎</span> Participants
            </h3>
            {participants.length > 5 && (
              <div className="search-bar" style={{ minWidth: 200 }}>
                <span className="search-icon">🔍</span>
                <input
                  placeholder="Search name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th style={{ width: 200 }}>Mark</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.map((p) => {
                  const uid = p.user?._id || p.user;
                  const isPresent = presentSet.has(uid);
                  return (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 500 }}>{p.user?.name}</td>
                      <td>
                        <span
                          className={`badge ${isPresent ? 'badge-published' : 'badge-danger'}`}
                        >
                          {isPresent ? 'Present' : 'Absent'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className={isPresent ? 'btn btn-success' : 'btn btn-ghost'}
                            style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
                            onClick={() => mark(uid, true)}
                          >
                            ✓ Present
                          </button>
                          <button
                            type="button"
                            className={!isPresent ? 'btn btn-danger' : 'btn btn-ghost'}
                            style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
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
        <h3 className="panel-title">
          <span className="panel-title-icon">📋</span> Attendance Log
        </h3>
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
                      className={`badge ${r.present ? 'badge-published' : 'badge-danger'}`}
                    >
                      {r.present ? 'Present' : 'Absent'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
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
