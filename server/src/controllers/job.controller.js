const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Fields a user is allowed to set directly. Anything else in the request
// (like "user" or "studyTasks") is ignored.
const EDITABLE_FIELDS = [
  'company', 'role', 'link', 'description', 'location', 'source',
  'salary', 'deadline', 'followUpDate', 'requiredSkills', 'notes',
];

const pickEditable = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  return data;
};

// Stops characters like ( or * in a search from breaking the search
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Finds a job only if it belongs to the logged-in user
const findOwnedJob = async (id, userId) => {
  const job = await Job.findOne({ _id: id, user: userId });
  if (!job) throw new ApiError(404, 'Job not found');
  return job;
};

// Sets the status, and records the applied date the first time a job leaves "Saved"
const applyStatus = (job, status) => {
  job.status = status;
  if (status !== 'Saved' && !job.appliedDate) job.appliedDate = new Date();
};

const createJob = asyncHandler(async (req, res) => {
  const job = new Job({ ...pickEditable(req.body), user: req.user._id });
  if (req.body.status) applyStatus(job, req.body.status);
  await job.save();
  res.status(201).json({ success: true, data: { job } });
});

const getJobs = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };

  // ?status=Saved   or   ?status=Applied,Interview,Offer,Rejected
  if (req.query.status) {
    const statuses = String(req.query.status).split(',').map((s) => s.trim());
    const invalid = statuses.filter((s) => !Job.STATUSES.includes(s));
    if (invalid.length) throw new ApiError(400, `Invalid status: ${invalid.join(', ')}`);
    filter.status = { $in: statuses };
  }

  // ?search=google   (matches company or role)
  if (req.query.search) {
    const pattern = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const jobs = await Job.find(filter).sort({ createdAt: -1 });

  // Default order: soonest deadline first, jobs with no deadline at the end.
  // ?sort=newest keeps the newest-first order from the query above.
  if (req.query.sort !== 'newest') {
    jobs.sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline - b.deadline;
    });
  }

  res.json({ success: true, count: jobs.length, data: { jobs } });
});

const getJob = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  res.json({ success: true, data: { job } });
});

const updateJob = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  job.set(pickEditable(req.body));
  await job.save();
  res.json({ success: true, data: { job } });
});

const updateJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!Job.STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${Job.STATUSES.join(', ')}`);
  }
  const job = await findOwnedJob(req.params.id, req.user._id);
  applyStatus(job, status);
  await job.save();
  res.json({ success: true, data: { job } });
});

const deleteJob = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req.params.id, req.user._id);
  await job.deleteOne();
  res.json({ success: true, message: 'Job deleted' });
});

module.exports = { createJob, getJobs, getJob, updateJob, updateJobStatus, deleteJob };