import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

const LEVELS = ['Beginner', 'Intermediate', 'Strong'];

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({ name: '', level: 'Beginner' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get('/skills');
      setSkills(res.data.data.skills);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addSkill = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/skills', form);
      setForm({ ...form, name: '' });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const changeLevel = async (skill, level) => {
    setError('');
    try {
      await api.put(`/skills/${skill._id}`, { level });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const removeSkill = async (skill) => {
    setError('');
    try {
      await api.delete(`/skills/${skill._id}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="page">
      <h2>My Skills</h2>
      <p className="muted">What you already know. Jobs are compared against this list.</p>

      {error && <div className="error">{error}</div>}

      <form onSubmit={addSkill} className="card row" style={{ alignItems: 'flex-end' }}>
        <div style={{ flex: 2 }}>
          <label htmlFor="skill-name">Skill</label>
          <input id="skill-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. React" required />
        </div>
        <div style={{ flex: 1 }}>
          <label htmlFor="skill-level">Level</label>
          <select id="skill-level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <button className="btn">Add</button>
      </form>

      {loading && <p className="muted">Loading...</p>}
      {!loading && skills.length === 0 && (
        <div className="card empty">No skills yet. Add what you already know.</div>
      )}

      {skills.map((skill) => (
        <div key={skill._id} className="card row between">
          <div className="row">
            <strong>{skill.name}</strong>
            <span className={`badge ${skill.level}`}>{skill.level}</span>
          </div>
          <div className="row">
            <select style={{ width: 'auto' }} value={skill.level} onChange={(e) => changeLevel(skill, e.target.value)}>
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
            <button className="btn btn-secondary btn-small" onClick={() => removeSkill(skill)}>Remove</button>
          </div>
        </div>
      ))}
    </div>
  );
}