const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Job = require('../src/models/Job');
const Skill = require('../src/models/Skill');

const userId = new mongoose.Types.ObjectId();
const baseJob = { user: userId, company: 'Acme', role: 'Developer' };

test('a job needs a company', async () => {
  await assert.rejects(new Job({ user: userId, role: 'Developer' }).validate(), /Company is required/);
});

test('a new job defaults to Saved and cleans up required skills', async () => {
  const job = new Job({ ...baseJob, requiredSkills: [' React ', 'react', 'Node', ''] });
  await job.validate();
  assert.equal(job.status, 'Saved');
  assert.deepEqual([...job.requiredSkills], ['react', 'node']);
});

test('rejects an unknown status', async () => {
  await assert.rejects(new Job({ ...baseJob, status: 'Pending' }).validate(), /Status must be one of/);
});

test('rejects a minimum salary above the maximum', async () => {
  const job = new Job({ ...baseJob, salary: { min: 900000, max: 500000 } });
  await assert.rejects(job.validate(), /Maximum salary cannot be less than minimum salary/);
});

test('rejects a follow-up date before the applied date', async () => {
  const job = new Job({ ...baseJob, appliedDate: '2027-01-10', followUpDate: '2027-01-05' });
  await assert.rejects(job.validate(), /Follow-up date cannot be before the applied date/);
});

test('rejects a study task without a topic', async () => {
  const job = new Job({ ...baseJob, studyTasks: [{ topic: '' }] });
  await assert.rejects(job.validate(), /Topic is required/);
});

test('a skill keeps a lowercase copy of its name and hides it in JSON', async () => {
  const skill = new Skill({ user: userId, name: ' React ' });
  await skill.validate();
  assert.equal(skill.nameLower, 'react');
  assert.equal(skill.level, 'Beginner');
  assert.equal('nameLower' in skill.toJSON(), false);
});

test('rejects an unknown skill level', async () => {
  await assert.rejects(new Skill({ user: userId, name: 'Go', level: 'Expert' }).validate(), /Level must be one of/);
});