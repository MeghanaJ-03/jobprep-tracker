// Makes "React ", "react" and "REACT" all look the same
const normalize = (text) => String(text).trim().toLowerCase();

// Turns anything into a clean list: only strings, lowercase, no blanks, no duplicates
const cleanList = (items) =>
  Array.isArray(items)
    ? [...new Set(items.filter((item) => typeof item === 'string').map(normalize).filter(Boolean))]
    : [];

// Compares a job's required skills with the user's skills.
// requiredSkills: array of strings, e.g. ['react', 'node']
// userSkills: array of skill objects, e.g. [{ name: 'React', level: 'Strong' }]
const computeSkillGap = (requiredSkills, userSkills) => {
  const required = cleanList(requiredSkills);

  const have = new Set(
    (Array.isArray(userSkills) ? userSkills : [])
      .filter((skill) => skill && typeof skill.name === 'string')
      .map((skill) => normalize(skill.name))
  );

  const matched = required.filter((skill) => have.has(skill));
  const missing = required.filter((skill) => !have.has(skill));

  const matchScore = required.length
    ? Math.round((matched.length / required.length) * 100)
    : 0;

  return { matched, missing, matchScore };
};

// Works out which study topics to add for the missing skills, skipping any skill
// the job already has a task for (either "Learn react" or just "react").
const buildStudyTopics = (missing, existingTasks) => {
  const existing = new Set(
    (Array.isArray(existingTasks) ? existingTasks : [])
      .filter((task) => task && typeof task.topic === 'string')
      .map((task) => normalize(task.topic))
  );

  return cleanList(missing)
    .filter((skill) => !existing.has(skill) && !existing.has(`learn ${skill}`))
    .map((skill) => `Learn ${skill}`);
};

module.exports = { computeSkillGap, buildStudyTopics, normalize };