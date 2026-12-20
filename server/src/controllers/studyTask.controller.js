const Job = require('../models/Job');
const Skill = require('../models/Skill');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { computeSkillGap, buildStudyTopics } = require('../services/skillGap.service');

// Finds a job only if it belongs to the logged-in user
const findOwnedJob = async (id, userId) => {
  const job = await Job.findOne({ _id: id, user: userId });
  if (!job) throw new ApiError(404, 'Job not found');
  return job;
};

// Finds one study task inside a job
const findTask = (job, taskId) => {
  const task = job.studyTasks.id(taskId);
  if (!task) throw new ApiError(404, 'Study task not found');
  return task;
};

const getSkillGap = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  const skills = await Skill.find({ user: req.user._id });
  const gap = computeSkillGap(job.requiredSkills, skills);

  res.json({
    success: true,
    data: { jobId: job._id, company: job.company, role: job.role, ...gap },
  });
});

const generateTasks = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  const skills = await Skill.find({ user: req.user._id });
  const { missing } = computeSkillGap(job.requiredSkills, skills);

  // only topics the job doesn't already have
  const topics = buildStudyTopics(missing, job.studyTasks);
  topics.forEach((topic) => job.studyTasks.push({ topic }));
  await job.save();

  res.json({ success: true, added: topics.length, data: { job } });
});

const addTask = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  job.studyTasks.push({ topic: req.body.topic, resourceLink: req.body.resourceLink });
  await job.save();

  const task = job.studyTasks[job.studyTasks.length - 1];
  res.status(201).json({ success: true, data: { task } });
});

const updateTask = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  const task = findTask(job, req.params.taskId);

  ['topic', 'done', 'resourceLink'].forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });
  await job.save();

  res.json({ success: true, data: { task } });
});

const deleteTask = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  const task = findTask(job, req.params.taskId);

  job.studyTasks.pull(task._id);
  await job.save();

  res.json({ success: true, message: 'Study task deleted' });
});

module.exports = { getSkillGap, generateTasks, addTask, updateTask, deleteTask };