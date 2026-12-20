const mongoose = require('mongoose');

const LEVELS = ['Beginner', 'Intermediate', 'Strong'];

const skillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [50, 'Skill name must be at most 50 characters'],
    },
    // lowercase copy of the name, used to match against a job's required skills
    nameLower: { type: String },
    level: {
      type: String,
      enum: { values: LEVELS, message: 'Level must be one of: ' + LEVELS.join(', ') },
      default: 'Beginner',
    },
  },
  {
    timestamps: true,
    toJSON: {
      // don't show the helper field in API responses
      transform: (doc, ret) => {
        delete ret.nameLower;
        return ret;
      },
    },
  }
);

// Keep nameLower in sync with name every time a skill is validated/saved
skillSchema.pre('validate', function () {
  if (this.name) this.nameLower = this.name.trim().toLowerCase();
});

// One skill name per user, ignoring capital letters ("React" and "react" are the same)
skillSchema.index({ user: 1, nameLower: 1 }, { unique: true });

const Skill = mongoose.model('Skill', skillSchema);
Skill.LEVELS = LEVELS;

module.exports = Skill;