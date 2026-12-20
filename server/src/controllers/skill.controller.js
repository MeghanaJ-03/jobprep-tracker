const Skill = require('../models/Skill');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Only these fields can be set by the user
const pickEditable = (body) => {
  const data = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.level !== undefined) data.level = body.level;
  return data;
};

// Finds a skill only if it belongs to the logged-in user
const findOwnedSkill = async (id, userId) => {
  const skill = await Skill.findOne({ _id: id, user: userId });
  if (!skill) throw new ApiError(404, 'Skill not found');
  return skill;
};

// Turns the database's "duplicate" error into a clear message
const rethrowDuplicate = (err) => {
  if (err.code === 11000) {
    throw new ApiError(409, 'You already have a skill with that name');
  }
  throw err;
};

const createSkill = asyncHandler(async (req, res) => {
  try {
    const skill = await Skill.create({ ...pickEditable(req.body), user: req.user._id });
    res.status(201).json({ success: true, data: { skill } });
  } catch (err) {
    rethrowDuplicate(err);
  }
});

const getSkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({ user: req.user._id }).sort({ nameLower: 1 });
  res.json({ success: true, count: skills.length, data: { skills } });
});

const updateSkill = asyncHandler(async (req, res) => {
  const skill = await findOwnedSkill(req.params.id, req.user._id);
  skill.set(pickEditable(req.body));
  try {
    await skill.save();
  } catch (err) {
    rethrowDuplicate(err);
  }
  res.json({ success: true, data: { skill } });
});

const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await findOwnedSkill(req.params.id, req.user._id);
  await skill.deleteOne();
  res.json({ success: true, message: 'Skill deleted' });
});

module.exports = { createSkill, getSkills, updateSkill, deleteSkill };