import { useState } from 'react';

export default function AgendaBuilder({ agenda = [], onChange, disabled }) {
  const [rows, setRows] = useState(
    agenda.length
      ? agenda.map((s) => ({
          sessionTitle: s.sessionTitle,
          speaker: s.speaker || '',
          startTime: s.startTime ? new Date(s.startTime).toISOString().slice(0, 16) : '',
          endTime: s.endTime ? new Date(s.endTime).toISOString().slice(0, 16) : '',
          venue: s.venue || '',
          description: s.description || '',
          _id: s._id,
        }))
      : [
          {
            sessionTitle: '',
            speaker: '',
            startTime: '',
            endTime: '',
            venue: '',
            description: '',
          },
        ]
  );

  const sync = (next) => {
    setRows(next);
    onChange(
      next
        .filter((r) => r.sessionTitle && r.startTime && r.endTime)
        .map((r) => ({
          sessionTitle: r.sessionTitle,
          speaker: r.speaker,
          startTime: new Date(r.startTime).toISOString(),
          endTime: new Date(r.endTime).toISOString(),
          venue: r.venue,
          description: r.description,
        }))
    );
  };

  const update = (i, field, val) => {
    const next = [...rows];
    next[i] = { ...next[i], [field]: val };
    sync(next);
  };

  const addRow = () => sync([...rows, { sessionTitle: '', speaker: '', startTime: '', endTime: '', venue: '', description: '' }]);

  const removeRow = (i) => sync(rows.filter((_, j) => j !== i));

  return (
    <div className="panel">
      <h4 style={{ marginTop: 0 }}>Agenda & sessions</h4>
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '0.75rem',
            marginBottom: '0.75rem',
          }}
        >
          <div className="form-grid">
            <label style={{ gridColumn: '1 / -1' }}>
              Session title
              <input
                value={r.sessionTitle}
                disabled={disabled}
                onChange={(e) => update(i, 'sessionTitle', e.target.value)}
              />
            </label>
            <label>
              Speaker
              <input value={r.speaker} disabled={disabled} onChange={(e) => update(i, 'speaker', e.target.value)} />
            </label>
            <label>
              Venue
              <input value={r.venue} disabled={disabled} onChange={(e) => update(i, 'venue', e.target.value)} />
            </label>
            <label>
              Start
              <input
                type="datetime-local"
                value={r.startTime}
                disabled={disabled}
                onChange={(e) => update(i, 'startTime', e.target.value)}
              />
            </label>
            <label>
              End
              <input
                type="datetime-local"
                value={r.endTime}
                disabled={disabled}
                onChange={(e) => update(i, 'endTime', e.target.value)}
              />
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Description
              <textarea
                value={r.description}
                disabled={disabled}
                onChange={(e) => update(i, 'description', e.target.value)}
              />
            </label>
          </div>
          {!disabled && rows.length > 1 && (
            <button type="button" className="btn btn-ghost" style={{ marginTop: '0.5rem' }} onClick={() => removeRow(i)}>
              Remove session
            </button>
          )}
        </div>
      ))}
      {!disabled && (
        <button type="button" className="btn btn-ghost" onClick={addRow}>
          + Add session
        </button>
      )}
    </div>
  );
}
