import { useState } from 'react';
import { toInputDate } from '../utils/format';

const toForm = (job) => ({
  company: job?.company || '',
  role: job?.role || '',
  link: job?.link || '',
  location: job?.location || '',
  source: job?.source || '',
  deadline: toInputDate(job?.deadline),
  salaryMin: job?.salary?.min ?? '',
  salaryMax: job?.salary?.max ?? '',
  requiredSkills: (job?.requiredSkills || []).join(', '),
  description: job?.description || '',
  notes: job?.notes || '',
});

export default function JobForm({ job, onSubmit, submitLabel, loading }) {
  const [form, setForm] = useState(toForm(job));

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      company: form.company,
      role: form.role,
      link: form.link,
      location: form.location,
      source: form.source,
      deadline: form.deadline,
      salary: {
        min: form.salaryMin === '' ? null : Number(form.salaryMin),
        max: form.salaryMax === '' ? null : Number(form.salaryMax),
        currency: 'INR',
      },
      // "React, Node ,mongodb" -> ["React", "Node", "mongodb"]
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      description: form.description,
      notes: form.notes,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-2">
        <div>
          <label htmlFor="company">Company *</label>
          <input id="company" name="company" value={form.company} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="role">Role *</label>
          <input id="role" name="role" value={form.role} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="deadline">Application deadline</label>
          <input id="deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="location">Location</label>
          <input id="location" name="location" value={form.location} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="source">Source</label>
          <input id="source" name="source" placeholder="LinkedIn, referral..." value={form.source} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="link">Job link</label>
          <input id="link" name="link" placeholder="https://..." value={form.link} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="salaryMin">Salary min (INR)</label>
          <input id="salaryMin" name="salaryMin" type="number" min="0" value={form.salaryMin} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="salaryMax">Salary max (INR)</label>
          <input id="salaryMax" name="salaryMax" type="number" min="0" value={form.salaryMax} onChange={handleChange} />
        </div>
      </div>

      <label htmlFor="requiredSkills">Required skills (separate with commas)</label>
      <input
        id="requiredSkills" name="requiredSkills" placeholder="React, Node, MongoDB"
        value={form.requiredSkills} onChange={handleChange}
      />

      <label htmlFor="description">Job description</label>
      <textarea id="description" name="description" value={form.description} onChange={handleChange} />

      <label htmlFor="notes">Notes</label>
      <textarea id="notes" name="notes" value={form.notes} onChange={handleChange} />

      <button className="btn" style={{ marginTop: '1rem' }} disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}