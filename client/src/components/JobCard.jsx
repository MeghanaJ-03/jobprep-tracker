import { Link } from 'react-router-dom';
import { deadlineInfo, formatDate, taskProgress } from '../utils/format';

export default function JobCard({ job }) {
  const dl = deadlineInfo(job.deadline);
  const { total, done, percent } = taskProgress(job.studyTasks);

  return (
    <Link to={`/jobs/${job._id}`} className="card card-link">
      <div className="row between">
        <div>
          <h3>{job.role}</h3>
          <div className="muted">
            {job.company}
            {job.location ? ` · ${job.location}` : ''}
          </div>
        </div>
        <span className={`badge ${job.status}`}>{job.status}</span>
      </div>

      <div className="row between" style={{ marginTop: '0.5rem' }}>
        {job.status === 'Saved' ? (
          <span className={dl.className}>
            {job.deadline ? `${formatDate(job.deadline)} · ${dl.label}` : dl.label}
          </span>
        ) : (
          <span className="muted">Applied {formatDate(job.appliedDate)}</span>
        )}
        {total > 0 && <span className="muted">Prep {done}/{total}</span>}
      </div>

      {total > 0 && (
        <div className="progress" style={{ marginTop: '0.4rem' }}>
          <div style={{ width: `${percent}%` }} />
        </div>
      )}

      {job.requiredSkills?.length > 0 && (
        <div style={{ marginTop: '0.5rem' }}>
          {job.requiredSkills.slice(0, 6).map((skill) => (
            <span key={skill} className="tag">{skill}</span>
          ))}
        </div>
      )}
    </Link>
  );
}