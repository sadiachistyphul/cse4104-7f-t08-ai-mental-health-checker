const { MoodEntry, ActivityLog } = require('../models');
const AppError = require('../utils/AppError');
const safety = require('../services/safetyService');

const toDto = (m) => ({
  id: m._id,
  moodLevel: m.moodLevel,
  stressLevel: m.stressLevel,
  sleepHours: m.sleepHours,
  reflectionText: m.reflectionText,
  entryDate: m.entryDate,
  createdAt: m.createdAt,
});

const checkReflection = async (user, entry) => {
  if (entry.reflectionText && safety.checkText(entry.reflectionText)) {
    await safety.recordEvent({ userId: user._id, moodId: entry._id, triggerType: 'mood_reflection' });
    return safety.buildCrisisPayload();
  }
  return { triggered: false };
};

exports.create = async (req, res) => {
  const { moodLevel, stressLevel, sleepHours, reflectionText, entryDate } = req.body;
  const entry = await MoodEntry.create({
    userId: req.user._id,
    moodLevel,
    stressLevel,
    sleepHours,
    reflectionText: reflectionText || '',
    ...(entryDate && { entryDate }),
  });

  const crisis = await checkReflection(req.user, entry);
  await ActivityLog.create({ userId: req.user._id, action: 'mood_created' });

  res.status(201).json({ success: true, message: 'Mood entry saved', data: { entry: toDto(entry), crisis } });
};

exports.list = async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.from || req.query.to) {
    filter.entryDate = {};
    if (req.query.from) filter.entryDate.$gte = new Date(req.query.from);
    if (req.query.to) filter.entryDate.$lte = new Date(req.query.to);
  }
  const limit = Math.min(Number(req.query.limit) || 100, 365);
  const entries = await MoodEntry.find(filter).sort({ entryDate: -1 }).limit(limit);

  res.json({ success: true, data: { count: entries.length, entries: entries.map(toDto) } });
};

exports.getOne = async (req, res) => {
  const entry = await MoodEntry.findOne({ _id: req.params.id, userId: req.user._id });
  if (!entry) throw new AppError('Mood entry not found', 404);
  res.json({ success: true, data: { entry: toDto(entry) } });
};

exports.update = async (req, res) => {
  const entry = await MoodEntry.findOne({ _id: req.params.id, userId: req.user._id });
  if (!entry) throw new AppError('Mood entry not found', 404);

  const fields = ['moodLevel', 'stressLevel', 'sleepHours', 'reflectionText', 'entryDate'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) entry[f] = req.body[f];
  });
  await entry.save();

  const crisis = req.body.reflectionText !== undefined
    ? await checkReflection(req.user, entry)
    : { triggered: false };
  await ActivityLog.create({ userId: req.user._id, action: 'mood_updated' });

  res.json({ success: true, message: 'Mood entry updated', data: { entry: toDto(entry), crisis } });
};

exports.remove = async (req, res) => {
  const result = await MoodEntry.deleteOne({ _id: req.params.id, userId: req.user._id });
  if (result.deletedCount === 0) throw new AppError('Mood entry not found', 404);
  await ActivityLog.create({ userId: req.user._id, action: 'mood_deleted' });
  res.json({ success: true, message: 'Mood entry deleted' });
};
