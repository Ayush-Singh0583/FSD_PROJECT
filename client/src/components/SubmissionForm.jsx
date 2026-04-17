import { useState } from 'react';

export default function SubmissionForm({ events, teams, onDone }) {
  const [eventId, setEventId] = useState(events[0]?._id || '');
  const [teamId, setTeamId] = useState(teams[0]?._id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [files, setFiles] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('event', eventId);
    fd.append('team', teamId);
    fd.append('title', title);
    fd.append('description', description);
    fd.append('githubUrl', githubUrl);
    fd.append('demoUrl', demoUrl);
    if (files) {
      for (let i = 0; i < files.length; i += 1) {
        fd.append('files', files[i]);
      }
    }
    await onDone(fd);
    setTitle('');
    setDescription('');
    setGithubUrl('');
    setDemoUrl('');
    setFiles(null);
  };

  return (
    <form className="panel" onSubmit={submit}>
      <h3 style={{ marginTop: 0 }}>Project submission</h3>
      <div className="form-grid">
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
        <label>
          Team
          <select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Project title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label>
          GitHub URL
          <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
        </label>
        <label>
          Demo URL
          <input value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Files (optional)
          <input type="file" multiple onChange={(e) => setFiles(e.target.files)} />
        </label>
      </div>
      <button type="submit" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
        Submit project
      </button>
    </form>
  );
}
