const {
  User, WellnessResource, CrisisContact, ActivityLog,
  Assessment, MoodEntry, SafetyEvent, AIAnalysis,
} = require('../models');
const AppError = require('../utils/AppError');

// ---------- users (no private content) ----------
exports.listUsers = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = 20;

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .select('name email role status createdAt'),
  ]);
  res.json({ success: true, data: { total, page, users } });
};

exports.setUserStatus = async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    throw new AppError('You cannot change the status of your own account', 400);
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  ).select('name email role status');
  if (!user) throw new AppError('User not found', 404);

  await ActivityLog.create({ userId: req.user._id, action: `admin_user_${req.body.status}` });
  res.json({ success: true, message: `User is now ${user.status}`, data: { user } });
};

// ---------- wellness library ----------
exports.createWellness = async (req, res) => {
  const item = await WellnessResource.create(req.body);
  await ActivityLog.create({ userId: req.user._id, action: 'admin_wellness_created' });
  res.status(201).json({ success: true, message: 'Wellness suggestion added', data: { resource: item } });
};

exports.updateWellness = async (req, res) => {
  const item = await WellnessResource.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Wellness suggestion not found', 404);
  await ActivityLog.create({ userId: req.user._id, action: 'admin_wellness_updated' });
  res.json({ success: true, message: 'Wellness suggestion updated', data: { resource: item } });
};

exports.deleteWellness = async (req, res) => {
  const item = await WellnessResource.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Wellness suggestion not found', 404);
  await ActivityLog.create({ userId: req.user._id, action: 'admin_wellness_deleted' });
  res.json({ success: true, message: 'Wellness suggestion deleted' });
};

// ---------- crisis contacts ----------
exports.listContacts = async (req, res) => {
  const contacts = await CrisisContact.find().sort({ name: 1 });
  res.json({ success: true, data: { contacts } });
};

exports.createContact = async (req, res) => {
  const contact = await CrisisContact.create(req.body);
  await ActivityLog.create({ userId: req.user._id, action: 'admin_contact_created' });
  res.status(201).json({ success: true, message: 'Crisis contact added', data: { contact } });
};

exports.updateContact = async (req, res) => {
  const contact = await CrisisContact.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!contact) throw new AppError('Crisis contact not found', 404);
  await ActivityLog.create({ userId: req.user._id, action: 'admin_contact_updated' });
  res.json({ success: true, message: 'Crisis contact updated', data: { contact } });
};

exports.deleteContact = async (req, res) => {
  const contact = await CrisisContact.findByIdAndDelete(req.params.id);
  if (!contact) throw new AppError('Crisis contact not found', 404);
  await ActivityLog.create({ userId: req.user._id, action: 'admin_contact_deleted' });
  res.json({ success: true, message: 'Crisis contact deleted' });
};

// ---------- logs and statistics ----------
exports.listLogs = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = 50;
  const filter = {};
  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
    if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
  }
  const [total, logs] = await Promise.all([
    ActivityLog.countDocuments(filter),
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .populate('userId', 'name email').lean(),
  ]);
  res.json({
    success: true,
    data: {
      total,
      page,
      logs: logs.map((l) => ({
        id: l._id,
        action: l.action,
        user: l.userId ? { name: l.userId.name, email: l.userId.email } : null,
        createdAt: l.createdAt,
      })),
    },
  });
};

exports.stats = async (req, res) => {
  const [users, activeUsers, assessments, moodEntries, safetyEvents, aiAnalyses] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: 'active' }),
    Assessment.countDocuments(),
    MoodEntry.countDocuments(),
    SafetyEvent.countDocuments(),
    AIAnalysis.countDocuments(),
  ]);
  res.json({
    success: true,
    data: { users, activeUsers, assessments, moodEntries, safetyEvents, aiAnalyses },
  });
};
