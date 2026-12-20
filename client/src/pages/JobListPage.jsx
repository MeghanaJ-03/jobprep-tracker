import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import JobCard from '../components/JobCard';

const APPLIED_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function JobListPage({ mode }) {
  const isToApply = mode === 'to-apply';
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // wait 300ms after typing stops, so we don't search on every keystroke
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          status: isToApply ? 'Saved' : statusFilter || APPLIED_STATUSES.join(','),
        };
        if (!isToApply) params.sort = 'newest'; // Applied list: newest first
        if (search.trim()) params.search = search.trim();
        const res = await api.get('/jobs', { params });
        setJobs(res.data.data.jobs);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [isToApply, search, statusFilter]);

  return (
    <div className="page">
      <div className="row between">
        <div>
          <h2>{isToApply ? 'To Apply' : 'Applied'}</h2>
          <p className="muted">
            {isToApply
              ? 'Jobs you saved, soonest deadline first.'
              : 'Jobs you have applied to, newest first.'}
          </p>
        </div>
        <Link to="/jobs/new" className="btn">+ Add job</Link>
      </div>

      <div className="toolbar">
        <input
          placeholder="Search company or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {!isToApply && (
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {APPLIED_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        )}
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      {!loading && !error && jobs.length === 0 && (
        <div className="card empty">
          {search ? 'No jobs match your search.' : isToApply ? 'No saved jobs yet. Add your first one!' : 'No applications yet.'}
        </div>
      )}

      {jobs.map((job) => (
        <JobCard key={job._id} job={job} />
      ))}
    </div>
  );
}