import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import SubmissionForm from '../components/SubmissionForm';

export default function Submissions() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [teams, setTeams] = useState([]);
  const [subs, setSubs] = useState([]);
  const [teamName, setTeamName] = useState('');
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
      const t = await api.get('/teams', { params: { event: eventId } });
      setTeams(t.data.teams || []);
      const s = await api.get('/submissions', { params: { event: eventId } });
      setSubs(s.data.submissions || []);
    })();
  }, [eventId]);

  const createTeam = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.post('/teams', { event: eventId, name: teamName, leader: user._id, members: [user._id] });
      setTeamName('');
      const t = await api.get('/teams', { params: { event: eventId } });
      setTeams(t.data.teams || []);
      setMsg('Team created successfully!');
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Could not create team');
    }
  };

  const submitProject = async (formData) => {
    setErr('');
    setMsg('');
    try {
      await api.post('/submissions', formData);
      const s = await api.get('/submissions', { params: { event: eventId } });
      setSubs(s.data.submissions || []);
      setMsg('Project submitted successfully!');
    } catch (e) {
      setErr(e.response?.data?.message || 'Submit failed');
    }
  };

  const rankStyles = {
    1: { background: 'rgba(245, 158, 11, 0.12)', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.25)' },
    2: { background: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', borderColor: 'rgba(148, 163, 184, 0.25)' },
    3: { background: 'rgba(180, 83, 9, 0.12)', color: '#d97706', borderColor: 'rgba(180, 83, 9, 0.25)' },
  };

  const rankEmoji = { 1: '🥇', 2: '🥈', 3: '🥉' };

  return (
    <div className="page-enter">
      <h1 className="page-title">Hackathon Submissions</h1>
      <p className="page-sub">Team project submission with optional file upload (stored on server).</p>
      {err && <div className="alert alert-error">{err}</div>}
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

      <form className="panel" onSubmit={createTeam}>
        <h3 className="panel-title">
          <span className="panel-title-icon">👥</span> Create Team
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <label style={{ flex: 1 }}>
            Team name
            <input value={teamName} onChange={(e) => setTeamName(e.target.value)} required placeholder="e.g. Code Crusaders" />
          </label>
          <button type="submit" className="btn btn-primary" style={{ marginBottom: '1px' }}>
            Create
          </button>
        </div>
        {teams.length > 0 && (
          <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {teams.map((t) => (
              <span key={t._id} className="badge badge-info" style={{ fontSize: '0.72rem' }}>
                {t.name}
              </span>
            ))}
          </div>
        )}
      </form>

      {teams.length > 0 && events.length > 0 && (
        <SubmissionForm events={events.filter((e) => e._id === eventId)} teams={teams} onDone={submitProject} />
      )}

      <div className="panel">
        <h3 className="panel-title">
          <span className="panel-title-icon">▲</span> Submissions
          {subs.length > 0 && (
            <span className="badge" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
              {subs.length} project{subs.length !== 1 ? 's' : ''}
            </span>
          )}
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Team</th>
                <th>Score</th>
                <th>Rank</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s._id}>
                  <td style={{ fontWeight: 600 }}>{s.title}</td>
                  <td>{s.team?.name}</td>
                  <td>
                    {s.totalScore != null ? (
                      <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{s.totalScore}</span>
                    ) : (
                      <span style={{ color: 'var(--muted)' }}>—</span>
                    )}
                  </td>
                  <td>
                    {s.rank != null ? (
                      <span className="badge" style={rankStyles[s.rank] || {}}>
                        {rankEmoji[s.rank] || ''} #{s.rank}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {subs.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">▲</div>
            <p>No submissions yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
