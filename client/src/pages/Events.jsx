import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EventForm from '../components/EventForm';
import AgendaBuilder from '../components/AgendaBuilder';

export default function Events() {
  const { isStaff } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [agendaDraft, setAgendaDraft] = useState([]);
  const [err, setErr] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', { params: { parentOnly: 'true' } });
      setEvents(data.events || []);
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (editing && editing._id) setAgendaDraft(editing.agenda || []);
    else if (editing && !editing._id) setAgendaDraft([]);
  }, [editing]);

  const saveEvent = async (payload) => {
    setErr('');
    try {
      const body = { ...payload, agenda: agendaDraft };
      if (editing && editing._id) {
        await api.put(`/events/${editing._id}`, body);
      } else {
        await api.post('/events', body);
      }
      setEditing(null);
      setAgendaDraft([]);
      await load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this event? Sub-events will be removed.')) return;
    try {
      await api.delete(`/events/${id}`);
      load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <span className="loading-text">Loading events…</span>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <h1 className="page-title">Events</h1>
      <p className="page-sub">Parent events (e.g. college fest). Sub-events are managed separately.</p>
      {err && <div className="alert alert-error">{err}</div>}

      {isStaff && (
        <>
          {!editing ? (
            <button type="button" className="btn btn-primary" style={{ marginBottom: '1rem' }} onClick={() => setEditing({})}>
              + New event
            </button>
          ) : (
            <>
              <EventForm
                initial={editing._id ? editing : null}
                onCancel={() => {
                  setEditing(null);
                  setAgendaDraft([]);
                }}
                onSubmit={saveEvent}
              />
              <AgendaBuilder key={editing._id || 'new'} agenda={editing.agenda} onChange={setAgendaDraft} />
            </>
          )}
        </>
      )}

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Start</th>
                <th>Status</th>
                {isStaff && <th style={{ width: 140 }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td style={{ fontWeight: 500 }}>{ev.title}</td>
                  <td style={{ textTransform: 'capitalize' }}>{ev.category?.replace('_', ' ')}</td>
                  <td>{new Date(ev.startDate).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${ev.status === 'published' ? 'badge-published' : 'badge-draft'}`}>{ev.status}</span>
                  </td>
                  {isStaff && (
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button type="button" className="btn btn-ghost" onClick={() => setEditing(ev)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger" onClick={() => remove(ev._id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {events.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>No events yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
