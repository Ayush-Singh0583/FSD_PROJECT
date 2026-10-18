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

  const StarRating = ({ label, value, onChange }) => (
    <div className="rating-item">
      <div className="rating-label">
        <span className="rating-label-text">{label}</span>
        <span className="rating-label-value">{value}/5</span>
      </div>
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`rating-star ${n <= value ? 'filled' : ''}`}
            onClick={() => onChange(n)}
            aria-label={`Rate ${n} out of 5`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="page-enter">
      <h1 className="page-title">Feedback</h1>
      <p className="page-sub">Share your experience to help us improve future events.</p>
      {msg && <div className="msg-success">{msg}</div>}

      <form className="panel" onSubmit={submit} style={{ maxWidth: 520 }}>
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

        <div className="rating-group" style={{ marginTop: '1.25rem' }}>
          <StarRating label="Overall Experience" value={overall} onChange={setOverall} />
          <StarRating label="Content Quality" value={content} onChange={setContent} />
          <StarRating label="Organization" value={organization} onChange={setOrganization} />
        </div>

        <label style={{ marginTop: '1.25rem' }}>
          Comments
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did you enjoy? What could be improved?" />
        </label>
        <button type="submit" className="btn btn-primary" style={{ marginTop: '0.75rem' }} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}
