import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function FeedbackPage() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [overall, setOverall] = useState(4);
  const [content, setContent] = useState(4);
  const [organization, setOrganization] = useState(4);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/events');
      setEvents(data.events || []);
      if (data.events?.[0]) setEventId(data.events[0]._id);
    })();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    setSubmitting(true);
    try {
      await api.post('/feedback', {
        event: eventId,
        ratings: { overall, content, organization },
        comment,
        anonymous: false,
      });
      setMsg('Thank you — feedback recorded!');
      setComment('');
    } finally {
      setSubmitting(false);
    }
  };

  const RatingInput = ({ label, value, onChange }) => (
    <label>
      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {label}
        <span style={{ fontSize: '0.75rem', color: 'var(--accent-light)', fontWeight: 600, textTransform: 'none', letterSpacing: 0 }}>
          {value}/5
        </span>
      </span>
      <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.25rem' }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${n <= value ? 'var(--accent)' : 'var(--border)'}`,
              background: n <= value
                ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(99, 102, 241, 0.1))'
                : 'var(--bg-elevated)',
              color: n <= value ? 'var(--accent-light)' : 'var(--muted)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              transition: 'all 0.15s ease',
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </label>
  );

  return (
    <div className="page-enter">
      <h1 className="page-title">Feedback</h1>
      <p className="page-sub">Post-event or session feedback (stored for organizers).</p>
      {msg && <div className="msg-success">{msg}</div>}

      <form className="panel" onSubmit={submit} style={{ maxWidth: 480 }}>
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <RatingInput label="Overall (1–5)" value={overall} onChange={setOverall} />
          <RatingInput label="Content (1–5)" value={content} onChange={setContent} />
          <RatingInput label="Organization (1–5)" value={organization} onChange={setOrganization} />
        </div>

        <label style={{ marginTop: '1rem' }}>
          Comments
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your thoughts…" />
        </label>
        <button type="submit" className="btn btn-primary" style={{ marginTop: '0.75rem' }} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit feedback'}
        </button>
      </form>
    </div>
  );
}
