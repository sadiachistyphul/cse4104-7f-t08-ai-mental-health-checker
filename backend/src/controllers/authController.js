const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, ActivityLog } = require('../models');
const AppError = require('../utils/AppError');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

exports.register = async (req, res) => {
  const { name, password } = req.body;
  const email = req.body.email.toLowerCase().trim();

  const existing = await User.findOne({ email });
  if (existing) throw new AppError('An account with this email already exists', 409);

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    consentGiven: true,
    consentAt: new Date(),
  });
  await ActivityLog.create({ userId: user._id, action: 'register' });

  res.status(201).json({
    success: true,
    message: 'Account created. Please log in.',
    data: { user: publicUser(user) },
  });
};

exports.login = async (req, res) => {
  const { password } = req.body;
  const email = req.body.email.toLowerCase().trim();

  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!passwordOk) {
    await ActivityLog.create({ userId: user ? user._id : undefined, action: 'login_failed' });
    throw new AppError('Invalid email or password', 401);
  }
  if (user.status !== 'active') {
    throw new AppError('This account is inactive. Please contact support.', 403);
  }

  const token = signToken(user);
  await ActivityLog.create({ userId: user._id, action: 'login' });

  res.json({
    success: true,
    message: 'Login successful',
    data: { token, user: publicUser(user) },
  });
};

exports.logout = async (req, res) => {
  await ActivityLog.create({ userId: req.user._id, action: 'logout' });
  res.json({ success: true, message: 'Logged out. Please delete the token on the client.' });
};
