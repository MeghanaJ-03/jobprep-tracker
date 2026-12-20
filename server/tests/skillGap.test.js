const { test } = require('node:test');
const assert = require('node:assert/strict');
const { computeSkillGap, buildStudyTopics } = require('../src/services/skillGap.service');

const mySkills = [{ name: 'React' }, { name: 'Node' }, { name: 'Git' }];

test('splits required skills into matched and missing, with a score', () => {
  const result = computeSkillGap(['react', 'node', 'mongodb', 'express'], mySkills);
  assert.deepEqual(result, {
    matched: ['react', 'node'],
    missing: ['mongodb', 'express'],
    matchScore: 50,
  });
});

test('ignores capital letters, extra spaces and duplicates', () => {
  const result = computeSkillGap(['React ', 'node', 'Mongo', 'react'], [{ name: 'React' }, { name: 'Node' }]);
  assert.deepEqual(result, { matched: ['react', 'node'], missing: ['mongo'], matchScore: 67 });
});

test('gives 100 when every required skill is matched', () => {
  const result = computeSkillGap(['React', 'git'], mySkills);
  assert.equal(result.matchScore, 100);
  assert.deepEqual(result.missing, []);
});

test('a job with no required skills scores 0', () => {
  assert.deepEqual(computeSkillGap([], mySkills), { matched: [], missing: [], matchScore: 0 });
});

test('a user with no skills is missing everything', () => {
  const result = computeSkillGap(['react', 'node'], []);
  assert.deepEqual(result, { matched: [], missing: ['react', 'node'], matchScore: 0 });
});

test('null or malformed input does not crash', () => {
  assert.deepEqual(computeSkillGap(null, null), { matched: [], missing: [], matchScore: 0 });
  assert.deepEqual(computeSkillGap(['undefined'], [{}]), {
    matched: [],
    missing: ['undefined'],
    matchScore: 0,
  });
});

test('creates a "Learn ..." topic for each missing skill', () => {
  assert.deepEqual(buildStudyTopics(['mongodb', 'express'], []), ['Learn mongodb', 'Learn express']);
});

test('skips skills that already have a task, in either wording', () => {
  assert.deepEqual(buildStudyTopics(['mongodb', 'express'], [{ topic: 'Learn mongodb' }]), ['Learn express']);
  assert.deepEqual(buildStudyTopics(['react'], [{ topic: 'React' }]), []);
});

test('generating twice never creates duplicates', () => {
  const first = buildStudyTopics(['react'], []);
  const second = buildStudyTopics(['react'], first.map((topic) => ({ topic })));
  assert.deepEqual(second, []);
});

test('duplicate missing skills produce one topic', () => {
  assert.deepEqual(buildStudyTopics(['react', 'React ', 'react'], []), ['Learn react']);
});