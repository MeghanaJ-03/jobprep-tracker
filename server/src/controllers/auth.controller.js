const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sendAuth = (res, statusCode, user) => {
  res.status(statusCode).json({
    success: true,
    data: {
      token: signToken(user._id),
      user: { id: user._id, name: user.name, email: user.email },
    },
  });
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });
  sendAuth(res, 201, user);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password is hidden by default, so we ask for it explicitly
  const user = await User.findOne({ email }).select('+password');

  // Same message for both cases, so attackers can't tell which emails exist
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  sendAuth(res, 200, user);
});

const getMe = asyncHandler(async (req, res) => {
  const { _id, name, email } = req.user;
  res.json({ success: true, data: { user: { id: _id, name, email } } });
});

module.exports = { register, login, getMe };