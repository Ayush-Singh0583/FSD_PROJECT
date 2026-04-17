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

  return (
    <div className="page-enter">
      <h1 className="page-title">Schedule calendar</h1>
      <p className="page-sub">Month view of event start dates across the platform.</p>
      <div className="panel" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <button type="button" className="btn btn-ghost" onClick={() => shift(-1)}>
          ←
        </button>
        <strong style={{ fontSize: '1.05rem', minWidth: 160, textAlign: 'center' }}>{label}</strong>
        <button type="button" className="btn btn-ghost" onClick={() => shift(1)}>
          →
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setMonth(new Date())} style={{ marginLeft: 'auto' }}>
          Today
        </button>
      </div>
      <div className="panel">
        <CalendarView events={events} month={month} />
      </div>
    </div>
  );
}
