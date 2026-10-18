import { Fragment, useEffect, useState } from 'react';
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
  const [expanded, setExpanded] = useState(null); // event id for detail view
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

  const toggleExpand = (id) => {
    setExpanded((prev) => (prev === id ? null : id));
  };

  const fmtDate = (d) =>
    new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <span className="loading-text">Loading events…</span>
      </div>
    );
  }

  const publishedCount = events.filter((e) => e.status === 'published').length;
  const draftCount = events.filter((e) => e.status === 'draft').length;

  return (
    <div className="page-enter">
      <h1 className="page-title">Events</h1>
      <p className="page-sub">Parent events (e.g. college fest). Sub-events are managed separately.</p>
      {err && <div className="alert alert-error">{err}</div>}

      {/* Quick Stats */}
      {isStaff && events.length > 0 && (
        <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <span className="badge" style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }}>
            {events.length} total
          </span>
          <span className="badge badge-published" style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }}>
            {publishedCount} published
          </span>
          <span className="badge badge-draft" style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }}>
            {draftCount} draft
          </span>
        </div>
      )}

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
                <Fragment key={ev._id}>
                  <tr
                    key={ev._id}
                    onClick={() => toggleExpand(ev._id)}
                    style={{ cursor: 'pointer' }}
                    className={expanded === ev._id ? 'row-expanded' : ''}
                  >
                    <td style={{ fontWeight: 500 }}>
                      <span style={{ marginRight: '0.4rem', fontSize: '0.65rem', opacity: 0.4, transition: 'transform 0.2s', display: 'inline-block', transform: expanded === ev._id ? 'rotate(90deg)' : 'none' }}>
                        ▶
                      </span>
                      {ev.title}
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{ev.category?.replace('_', ' ')}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{new Date(ev.startDate).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${ev.status === 'published' ? 'badge-published' : 'badge-draft'}`}>{ev.status}</span>
                    </td>
                    {isStaff && (
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ fontSize: '0.8rem', padding: '0.4rem 0.7rem' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditing(ev);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: '0.4rem 0.7rem' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              remove(ev._id);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                  {expanded === ev._id && (
                    <tr key={`${ev._id}-detail`} className="event-expand-row">
                      <td colSpan={isStaff ? 5 : 4}>
                        <div className="event-expand-body">
                          {ev.description && (
                            <div className="event-expand-section">
                              <strong>Description</strong>
                              <p style={{ whiteSpace: 'pre-wrap', margin: '0.3rem 0 0' }}>{ev.description}</p>
                            </div>
                          )}
                          <div className="event-expand-grid">
                            <div className="event-expand-section">
                              <strong>📅 Start</strong>
                              <span>{fmtDate(ev.startDate)}</span>
                            </div>
                            <div className="event-expand-section">
                              <strong>📅 End</strong>
                              <span>{fmtDate(ev.endDate)}</span>
                            </div>
                            {ev.venue && (
                              <div className="event-expand-section">
                                <strong>📍 Venue</strong>
                                <span>{ev.venue}</span>
                              </div>
                            )}
                            {ev.onlineLink && (
                              <div className="event-expand-section">
                                <strong>🔗 Online link</strong>
                                <a href={ev.onlineLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', wordBreak: 'break-all' }}>
                                  {ev.onlineLink}
                                </a>
                              </div>
                            )}
                          </div>
                          {ev.rules && (
                            <div className="event-expand-section">
                              <strong>📜 Rules</strong>
                              <p style={{ whiteSpace: 'pre-wrap', margin: '0.3rem 0 0' }}>{ev.rules}</p>
                            </div>
                          )}
                          {ev.agenda && ev.agenda.length > 0 && (
                            <div className="event-expand-section">
                              <strong>🗓️ Agenda</strong>
                              <div style={{ marginTop: '0.35rem' }}>
                                {ev.agenda.map((s, si) => (
                                  <div key={s._id || si} className="event-agenda-item">
                                    <strong>{s.sessionTitle}</strong>
                                    {s.speaker && <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}> — {s.speaker}</span>}
                                    {s.venue && <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}> @ {s.venue}</span>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {ev.createdBy && (
                            <div className="event-expand-section" style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                              Created by {ev.createdBy.name || ev.createdBy.email}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {events.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>No events yet.</p>
            {isStaff && (
              <div className="empty-state-cta">
                <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
                  Create your first event
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
