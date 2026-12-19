const mongoose = require('mongoose');

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

// A study task lives inside a job (embedded), it is not its own collection
const studyTaskSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    trim: true,
    maxlength: [100, 'Topic must be at most 100 characters'],
  },
  done: { type: Boolean, default: false },
  resourceLink: {
    type: String,
    trim: true,
    match: [/^https?:\/\/\S+$/i, 'Resource link must be a valid URL'],
  },
});

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    link: {
      type: String,
      trim: true,
      match: [/^https?:\/\/\S+$/i, 'Link must be a valid URL'],
    },
    description: { type: String, trim: true, maxlength: [5000, 'Description is too long'] },
    location: { type: String, trim: true, maxlength: [100, 'Location is too long'] },
    source: { type: String, trim: true, maxlength: [100, 'Source is too long'] },
    salary: {
      min: { type: Number, min: [0, 'Salary cannot be negative'] },
      max: { type: Number, min: [0, 'Salary cannot be negative'] },
      currency: { type: String, trim: true, default: 'INR' },
    },
    deadline: { type: Date },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'Saved',
    },
    appliedDate: { type: Date },
    followUpDate: { type: Date },
    requiredSkills: {
      type: [String],
      // clean up: trim, lowercase, remove blanks and duplicates
      set: (skills) =>
        Array.isArray(skills)
          ? [...new Set(skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean))]
          : skills,
    },
    studyTasks: [studyTaskSchema],
    notes: { type: String, trim: true, maxlength: [5000, 'Notes are too long'] },
  },
  { timestamps: true }
);

// Extra rules that involve more than one field
jobSchema.pre('validate', async function () {
  const { min, max } = this.salary || {};
  if (min != null && max != null && min > max) {
    this.invalidate('salary.max', 'Maximum salary cannot be less than minimum salary');
  }
  if (this.followUpDate && this.appliedDate && this.followUpDate < this.appliedDate) {
    this.invalidate('followUpDate', 'Follow-up date cannot be before the applied date');
  }
});

// Makes the "my jobs, filtered by status, sorted by deadline" query fast
jobSchema.index({ user: 1, status: 1, deadline: 1 });

const Job = mongoose.model('Job', jobSchema);
Job.STATUSES = STATUSES;

module.exports = Job;