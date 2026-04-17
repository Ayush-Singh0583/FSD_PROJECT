import { useMemo } from 'react';

function startOfMonth(d) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export default function CalendarView({ events = [], month = new Date() }) {
  const grid = useMemo(() => {
    const start = startOfMonth(month);
    const startWeekday = start.getDay();
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push({ type: 'pad', date: addDays(start, i - startWeekday) });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const date = new Date(start.getFullYear(), start.getMonth(), d);
      cells.push({ type: 'day', date, day: d });
    }
    while (cells.length % 7 !== 0) cells.push({ type: 'pad', date: null });
    return cells;
  }, [month]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventsByDay = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      const sd = new Date(ev.startDate);
      const key = `${sd.getFullYear()}-${sd.getMonth()}-${sd.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    });
    return map;
  }, [events]);

  return (
    <div>
      <div className="cal-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="cal-head">
            {d}
          </div>
        ))}
        {grid.map((cell, idx) => {
          if (cell.type === 'pad') {
            return (
              <div key={idx} className="cal-cell muted">
                <span className="cal-day-num">{cell.date?.getDate()}</span>
              </div>
            );
          }
          const key = `${cell.date.getFullYear()}-${cell.date.getMonth()}-${cell.day}`;
          const dayEvents = eventsByDay[key] || [];
          const isToday = cell.date.getTime() === today.getTime();
          return (
            <div key={idx} className={`cal-cell ${isToday ? 'today' : ''}`}>
              <span className="cal-day-num">{cell.day}</span>
              {dayEvents.map((ev) => (
                <div key={ev._id} className="cal-event" title={ev.title}>
                  {ev.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
