import { useEffect, useState } from 'react';
import { api } from '../api/client';
import CalendarView from '../components/CalendarView';

export default function Calendar() {
  const [events, setEvents] = useState([]);
  const [month, setMonth] = useState(new Date());

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/events');
      setEvents(data.events || []);
    })();
  }, []);

  const label = month.toLocaleString('default', { month: 'long', year: 'numeric' });

  const shift = (delta) => {
    const n = new Date(month);
    n.setMonth(n.getMonth() + delta);
    setMonth(n);
  };

  const eventsThisMonth = events.filter((e) => {
    const d = new Date(e.startDate);
    return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
  });

  return (
    <div className="page-enter">
      <h1 className="page-title">Schedule Calendar</h1>
      <p className="page-sub">Month view of event start dates across the platform.</p>

      <div className="panel" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <button type="button" className="btn btn-ghost btn-icon" onClick={() => shift(-1)} aria-label="Previous month">
          ←
        </button>
        <strong style={{ fontSize: '1.05rem', minWidth: 180, textAlign: 'center', letterSpacing: '-0.02em' }}>{label}</strong>
        <button type="button" className="btn btn-ghost btn-icon" onClick={() => shift(1)} aria-label="Next month">
          →
        </button>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {eventsThisMonth.length > 0 && (
            <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
              {eventsThisMonth.length} event{eventsThisMonth.length !== 1 ? 's' : ''}
            </span>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => setMonth(new Date())} style={{ fontSize: '0.82rem' }}>
            Today
          </button>
        </div>
      </div>
      <div className="panel">
        <CalendarView events={events} month={month} />
      </div>
    </div>
  );
}
