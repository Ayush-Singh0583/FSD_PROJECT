import { useState } from 'react';

const CATEGORIES = [
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'fest_event', label: 'Fest event' },
  { value: 'conference', label: 'Conference' },
  { value: 'technical_competition', label: 'Technical competition' },
];

const STATUSES = ['draft', 'published', 'postponed', 'archived', 'cancelled'];

export default function EventForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    category: initial?.category || 'workshop',
    startDate: initial?.startDate ? initial.startDate.slice(0, 16) : '',
    endDate: initial?.endDate ? initial.endDate.slice(0, 16) : '',
    venue: initial?.venue || '',
    onlineLink: initial?.onlineLink || '',
    rules: initial?.rules || '',
    status: initial?.status || 'draft',
    parentEvent: initial?.parentEvent || '',
  });

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      parentEvent: form.parentEvent || null,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} className="panel">
      <h3 style={{ marginTop: 0 }}>{initial ? 'Edit event' : 'New event'}</h3>
      <div className="form-grid">
        <label style={{ gridColumn: '1 / -1' }}>
          Title
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Description
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label>
          Category
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Start
          <input
            type="datetime-local"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            required
          />
        </label>
        <label>
          End
          <input
            type="datetime-local"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            required
          />
        </label>
        <label>
          Venue
          <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
        </label>
        <label>
          Online link
          <input value={form.onlineLink} onChange={(e) => setForm({ ...form, onlineLink: e.target.value })} />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Rules
          <textarea value={form.rules} onChange={(e) => setForm({ ...form, rules: e.target.value })} />
        </label>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
        <button type="submit" className="btn btn-primary">
          Save
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
