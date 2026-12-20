import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { deadlineInfo, formatDate, taskProgress } from '../utils/format';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [gap, setGap] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newLink, setNewLink] = useState('');

  // loads the job and its skill-gap result together
  const load = useCallback(async () => {
    try {
      const [jobRes, gapRes] = await Promise.all([
        api.get(`/jobs/${id}`),
        api.get(`/jobs/${id}/skill-gap`),
      ]);
      setJob(jobRes.data.data.job);
      setGap(gapRes.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // runs an action, then reloads the page data
  const run = async (action) => {
    setError('');
    setMessage('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const changeStatus = (status) => run(() => api.patch(`/jobs/${id}/status`, { status }));

  const generateTasks = async () => {
    setError('');
    setMessage('');
    try {
      const res = await api.post(`/jobs/${id}/generate-tasks`);
      setMessage(
        res.data.added
          ? `Added ${res.data.added} study task(s).`
          : 'Nothing new to add: every missing skill already has a task.'
      );
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleTask = (task) =>
    run(() => api.patch(`/jobs/${id}/tasks/${task._id}`, { done: !task.done }));

  const deleteTask = (task) => run(() => api.delete(`/jobs/${id}/tasks/${task._id}`));

  const addTask = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post(`/jobs/${id}/tasks`, { topic: newTopic, resourceLink: newLink });
      setNewTopic('');
      setNewLink('');
    });
  };

  const deleteJob = async () => {
    if (!window.confirm('Delete this job? This cannot be undone.')) return;
    try {
      await api.delete(`/jobs/${id}`);
      navigate('/to-apply');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!job) {
    return (
      <div className="page">
        {error ? <div className="error">{error}</div> : <p className="muted">Loading...</p>}
        <Link to="/to-apply">Back to jobs</Link>
      </div>
    );
  }

  const dl = deadlineInfo(job.deadline);
  const { total, done, percent } = taskProgress(job.studyTasks);
  const salary =
    job.salary?.min != null || job.salary?.max != null
      ? `${job.salary.min ?? '?'} - ${job.salary.max ?? '?'} ${job.salary.currency || ''}`
      : '';

  return (
    <div className="page">
      <div className="row between">
        <div>
          <h2>{job.role}</h2>
          <div className="muted">
            {job.company}
            {job.location ? ` · ${job.location}` : ''}
            {job.source ? ` · via ${job.source}` : ''}
          </div>
        </div>
        <div className="row">
          <Link to={`/jobs/${id}/edit`} className="btn btn-secondary btn-small">Edit</Link>
          <button className="btn btn-danger btn-small" onClick={deleteJob}>Delete</button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      {/* status and key facts */}
      <div className="card">
        <div className="row between">
          <div className="row">
            <label htmlFor="status" style={{ margin: 0 }}>Status</label>
            <select
              id="status" style={{ width: 'auto' }}
              value={job.status} onChange={(e) => changeStatus(e.target.value)}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            {job.deadline && (
              <span className={dl.className}>Deadline {formatDate(job.deadline)} · {dl.label}</span>
            )}
          </div>
        </div>
        <div className="muted" style={{ marginTop: '0.75rem' }}>
          {job.appliedDate && <div>Applied on {formatDate(job.appliedDate)}</div>}
          {salary && <div>Salary: {salary}</div>}
          {job.link && (
            <div>
              <a href={job.link} target="_blank" rel="noreferrer">Open job posting</a>
            </div>
          )}
        </div>
        {job.description && <p style={{ whiteSpace: 'pre-wrap' }}>{job.description}</p>}
        {job.notes && (
          <p className="muted" style={{ whiteSpace: 'pre-wrap' }}>Notes: {job.notes}</p>
        )}
      </div>

      {/* skill gap */}
      <div className="card">
        <div className="row between">
          <h3>Skill match</h3>
          {gap && <strong>{gap.matchScore}%</strong>}
        </div>
        {gap && job.requiredSkills.length === 0 && (
          <p className="muted">Add required skills to this job (Edit) to see how well you match.</p>
        )}
        {gap && job.requiredSkills.length > 0 && (
          <>
            <div className="progress"><div style={{ width: `${gap.matchScore}%` }} /></div>
            <p style={{ marginBottom: 0 }}>
              <strong>You have: </strong>
              {gap.matched.length ? gap.matched.map((s) => <span key={s} className="tag matched">{s}</span>) : <span className="muted">none yet</span>}
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>Missing: </strong>
              {gap.missing.length ? gap.missing.map((s) => <span key={s} className="tag missing">{s}</span>) : <span className="muted">nothing, you cover everything!</span>}
            </p>
            {gap.missing.length > 0 && (
              <button className="btn btn-small" style={{ marginTop: '0.75rem' }} onClick={generateTasks}>
                Generate study tasks from missing skills
              </button>
            )}
          </>
        )}
      </div>

      {/* study tasks */}
      <div className="card">
        <div className="row between">
          <h3>Study plan</h3>
          {total > 0 && <span className="muted">{done} of {total} done</span>}
        </div>
        {total > 0 && <div className="progress"><div style={{ width: `${percent}%` }} /></div>}

        {total === 0 && <p className="muted">No study tasks yet. Generate them from your missing skills, or add your own.</p>}

        {job.studyTasks.map((task) => (
          <div key={task._id} className={`task ${task.done ? 'done' : ''}`}>
            <input type="checkbox" checked={task.done} onChange={() => toggleTask(task)} />
            <span className="task-topic">
              {task.topic}
              {task.resourceLink && (
                <> · <a href={task.resourceLink} target="_blank" rel="noreferrer">resource</a></>
              )}
            </span>
            <button className="btn btn-secondary btn-small" onClick={() => deleteTask(task)}>Remove</button>
          </div>
        ))}

        <form onSubmit={addTask} className="row" style={{ marginTop: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 2 }}>
            <label htmlFor="topic">Add a task</label>
            <input id="topic" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="e.g. Revise React hooks" required />
          </div>
          <div style={{ flex: 2 }}>
            <label htmlFor="resource">Link (optional)</label>
            <input id="resource" value={newLink} onChange={(e) => setNewLink(e.target.value)} placeholder="https://..." />
          </div>
          <button className="btn">Add</button>
        </form>
      </div>
    </div>
  );
}