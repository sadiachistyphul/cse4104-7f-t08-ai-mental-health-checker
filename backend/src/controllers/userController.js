const bcrypt = require('bcrypt');
const {
  User, ActivityLog, Assessment, AssessmentAnswer, MoodEntry,
  AIAnalysis, Recommendation, SafetyEvent,
} = require('../models');
const AppError = require('../utils/AppError');

const profile = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  consentGiven: u.consentGiven,
  consentAt: u.consentAt,
  createdAt: u.createdAt,
});

exports.getMe = async (req, res) => {
  res.json({ success: true, data: { user: profile(req.user) } });
};

exports.updateMe = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: req.body.name },
    { new: true, runValidators: true }
  );
  await ActivityLog.create({ userId: user._id, action: 'profile_updated' });
  res.json({ success: true, message: 'Profile updated', data: { user: profile(user) } });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw new AppError('Current password is incorrect', 400);
  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from the current password', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  await ActivityLog.create({ userId: user._id, action: 'password_changed' });
  res.json({ success: true, message: 'Password changed successfully' });
};

exports.deleteMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  const ok = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!ok) throw new AppError('Password is incorrect', 400);

  const userId = user._id;
  const assessmentIds = (await Assessment.find({ userId }).select('_id')).map((a) => a._id);
  const analysisIds = (await AIAnalysis.find({ userId }).select('_id')).map((a) => a._id);

  await AssessmentAnswer.deleteMany({ assessmentId: { $in: assessmentIds } });
  await Assessment.deleteMany({ userId });
  await Recommendation.deleteMany({ analysisId: { $in: analysisIds } });
  await AIAnalysis.deleteMany({ userId });
  await MoodEntry.deleteMany({ userId });
  await SafetyEvent.deleteMany({ userId });
  await ActivityLog.deleteMany({ userId });
  await User.deleteOne({ _id: userId });
  await ActivityLog.create({ action: 'account_deleted' });

  res.json({ success: true, message: 'Your account and all your data have been deleted.' });
};
