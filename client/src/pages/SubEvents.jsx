import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'hackathon',
  'workshop',
  'seminar',
  'fest_event',
  'conference',
  'technical_competition',
];

export default function SubEvents() {
  const { isStaff } = useAuth();
  const [parents, setParents] = useState([]);
  const [parentId, setParentId] = useState('');
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'workshop',
    startDate: '',
    endDate: '',
    venue: '',
    status: 'draft',
  });
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/events', { params: { parentOnly: 'true' } });
      setParents(data.events || []);
      if (data.events?.[0]) setParentId(data.events[0]._id);
    })();
  }, []);

  useEffect(() => {
    if (!parentId) return;
    setLoading(true);
    (async () => {
      try {
        const { data } = await api.get('/sub-events', { params: { parentEvent: parentId } });
        setSubs(data.subEvents || []);
      } finally {
        setLoading(false);
      }
    })();
  }, [parentId]);

  const createSub = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/sub-events', {
        ...form,
        parentEvent: parentId,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      });
      setForm({
        title: '',
        description: '',
        category: 'workshop',
        startDate: '',
        endDate: '',
        venue: '',
        status: 'draft',
      });
      setShowForm(false);
      const { data } = await api.get('/sub-events', { params: { parentEvent: parentId } });
      setSubs(data.subEvents || []);
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed');
    }
  };

  const publishedCount = subs.filter((s) => s.status === 'published').length;

  return (
    <div className="page-enter">
      <h1 className="page-title">Sub-events</h1>
      <p className="page-sub">Nested events under a main fest or conference.</p>
      {err && <div className="alert alert-error">{err}</div>}

      <div className="panel" style={{ maxWidth: 400 }}>
        <label>
          Parent event
          <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
            {parents.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        {subs.length > 0 && (
          <div style={{ marginTop: '0.65rem', display: 'flex', gap: '0.4rem' }}>
            <span className="badge" style={{ fontSize: '0.7rem' }}>{subs.length} sub-event{subs.length !== 1 ? 's' : ''}</span>
            {publishedCount > 0 && (
              <span className="badge badge-published" style={{ fontSize: '0.7rem' }}>{publishedCount} live</span>
            )}
          </div>
        )}
      </div>

      {isStaff && parentId && (
        <>
          {!showForm ? (
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginBottom: '1rem' }}
              onClick={() => setShowForm(true)}
            >
              + Add sub-event
            </button>
          ) : (
            <form className="panel" onSubmit={createSub}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 className="panel-title" style={{ margin: 0 }}>
                  <span className="panel-title-icon">◈</span> Add Sub-event
                </h3>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
              <div className="form-grid">
                <label style={{ gridColumn: '1 / -1' }}>
                  Title
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </label>
                <label>
                  Category
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="draft">draft</option>
                    <option value="published">published</option>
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
                <label style={{ gridColumn: '1 / -1' }}>
                  Venue
                  <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
                </label>
                <label style={{ gridColumn: '1 / -1' }}>
                  Description
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </label>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
                Create sub-event
              </button>
            </form>
          )}
        </>
      )}

      <div className="panel">
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <span className="loading-text">Loading sub-events…</span>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Start</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {subs.map((s) => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 500 }}>{s.title}</td>
                      <td style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{s.category?.replace('_', ' ')}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{new Date(s.startDate).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${s.status === 'published' ? 'badge-published' : 'badge-draft'}`}>{s.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {subs.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">◈</div>
                <p>No sub-events for this parent.</p>
                {isStaff && parentId && (
                  <div className="empty-state-cta">
                    <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
                      Add first sub-event
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
