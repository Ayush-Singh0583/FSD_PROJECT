export default function ParticipantTable({ rows, onUpdate, canEdit }) {
  if (!rows?.length) {
    return <p style={{ color: 'var(--muted)' }}>No participants yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Event</th>
            <th>Group</th>
            <th>Status</th>
            {canEdit && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p._id}>
              <td>{p.user?.name}</td>
              <td>{p.user?.email}</td>
              <td>{p.event?.title}</td>
              <td>{p.groupLabel || '—'}</td>
              <td>
                <span className="badge">{p.registrationStatus}</span>
              </td>
              {canEdit && (
                <td>
                  <select
                    value={p.registrationStatus}
                    onChange={(e) => onUpdate(p._id, { registrationStatus: e.target.value })}
                  >
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                    <option value="checked_in">checked_in</option>
                    <option value="withdrawn">withdrawn</option>
                  </select>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
