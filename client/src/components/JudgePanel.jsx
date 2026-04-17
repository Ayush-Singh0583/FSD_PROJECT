import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function JudgePanel() {
  const { isStaff } = useAuth();
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [subs, setSubs] = useState([]);
  const [scores, setScores] = useState({});
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');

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
      const s = await api.get('/submissions', { params: { event: eventId } });
      setSubs(s.data.submissions || []);
      try {
        const j = await api.get('/judging/scores', { params: { event: eventId } });
        const map = {};
        (j.data.scores || []).forEach((row) => {
          map[row.submission._id || row.submission] = row;
        });
        setScores(map);
      } catch {
        setScores({});
      }
    })();
  }, [eventId]);

  const saveScore = async (submissionId, totalScore, comments) => {
    setMsg('');
    try {
      await api.post('/judging/scores', {
        submission: submissionId,
        criteriaScores: [],
        totalScore: Number(totalScore),
        comments,
      });
      const j = await api.get('/judging/scores', { params: { event: eventId } });
      const map = {};
      (j.data.scores || []).forEach((row) => {
        map[row.submission._id || row.submission] = row;
      });
      setScores(map);
      const s = await api.get('/submissions', { params: { event: eventId } });
      setSubs(s.data.submissions || []);
      setMsg('Score saved successfully!');
      setMsgType('success');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Failed to save score');
      setMsgType('error');
    }
  };

  const publish = async () => {
    try {
      await api.post(`/judging/publish-winners/${eventId}`);
      const s = await api.get('/submissions', { params: { event: eventId } });
      setSubs(s.data.submissions || []);
      setMsg('Winners published — ranked by average score!');
      setMsgType('success');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Publish failed');
      setMsgType('error');
    }
  };

  return (
    <div className="page-enter">
      <h1 className="page-title">Judge panel</h1>
      <p className="page-sub">Score submissions and publish rankings (organizers).</p>
      {msg && (
        msgType === 'success'
          ? <div className="msg-success">{msg}</div>
          : <div className="alert alert-error">{msg}</div>
      )}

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
        {isStaff && (
          <button type="button" className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={publish}>
            Publish winners / rankings
          </button>
        )}
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Team</th>
                <th>Total (avg)</th>
                <th>Your score</th>
                <th>Comments</th>
                <th style={{ width: 80 }} />
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <JudgeRow key={s._id} submission={s} existing={scores[s._id]} onSave={saveScore} />
              ))}
            </tbody>
          </table>
        </div>
        {subs.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">★</div>
            <p>No submissions to judge.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function JudgeRow({ submission, existing, onSave }) {
  const [total, setTotal] = useState(existing?.totalScore ?? 8);
  const [comments, setComments] = useState(existing?.comments ?? '');

  return (
    <tr>
      <td style={{ fontWeight: 500 }}>{submission.title}</td>
      <td>{submission.team?.name}</td>
      <td>
        {submission.totalScore != null ? (
          <span style={{ fontWeight: 600, color: 'var(--accent-light)' }}>{submission.totalScore}</span>
        ) : '—'}
      </td>
      <td>
        <input
          type="number"
          min={0}
          max={100}
          step={0.5}
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          style={{ width: 80 }}
        />
      </td>
      <td>
        <input value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Add comments…" />
      </td>
      <td>
        <button type="button" className="btn btn-primary" onClick={() => onSave(submission._id, total, comments)} style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}>
          Save
        </button>
      </td>
    </tr>
  );
}
