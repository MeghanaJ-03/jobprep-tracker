import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import JobForm from '../components/JobForm';

export default function JobFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.data.job);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError('');
    try {
      const res = id ? await api.put(`/jobs/${id}`, payload) : await api.post('/jobs', payload);
      navigate(`/jobs/${res.data.data.job._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page muted">Loading...</div>;

  return (
    <div className="page">
      <h2>{id ? 'Edit job' : 'Add a job'}</h2>
      {error && <div className="error">{error}</div>}
      {(!id || job) && (
        <div className="card">
          <JobForm
            job={job}
            onSubmit={handleSubmit}
            loading={saving}
            submitLabel={id ? 'Save changes' : 'Add job'}
          />
        </div>
      )}
    </div>
  );
}