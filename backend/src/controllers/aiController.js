const { AIAnalysis, Recommendation, MoodEntry, Assessment, WellnessResource, ActivityLog } = require('../models');
const AppError = require('../utils/AppError');
const safety = require('../services/safetyService');
const { generateReflection } = require('../services/aiService');

const DISCLAIMER = 'This reflection is not a diagnosis or medical advice. AI can be wrong.';

const toDto = (a, resources = []) => ({
  id: a._id,
  summary: a.summaryText,
  patterns: a.patternText ? a.patternText.split('\n') : [],
  suggestions: resources.map((r) => ({ id: r._id, title: r.title, category: r.category, description: r.description })),
  usedFallback: a.usedFallback,
  createdAt: a.createdAt,
  disclaimer: DISCLAIMER,
});

exports.create = async (req, res) => {
  const { days } = req.body;
  const userId = req.user._id;
  if (!req.user.consentGiven) throw new AppError('Consent is required for AI reflections', 403);

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const entries = await MoodEntry.find({ userId, entryDate: { $gte: since } }).sort({ entryDate: -1 }).limit(30);
  if (!entries.length) throw new AppError('Add at least one mood entry in this period first', 400);

  const last = await Assessment.findOne({ userId }).sort({ takenAt: -1 }).populate('bandId', 'label');
  const assessment = last ? { totalScore: last.totalScore, label: last.bandId?.label } : null;

  const result = await generateReflection({ entries, assessment, days });

  const analysis = await AIAnalysis.create({
    userId,
    moodId: entries[0]._id,
    assessmentId: last?._id,
    summaryText: result.summary,
    patternText: result.patterns.join('\n'),
    modelName: result.modelName,
    usedFallback: result.usedFallback,
  });

  const resources = (await Promise.all(
    result.tags.map((category) => WellnessResource.findOne({ category, isActive: true }))
  )).filter(Boolean);
  if (resources.length) {
    await Recommendation.insertMany(resources.map((r) => ({ analysisId: analysis._id, resourceId: r._id })));
  }
  await ActivityLog.create({ userId, action: 'ai_analysis' });

  const flagged = entries.some((e) => safety.checkText(e.reflectionText));
  const crisis = flagged ? await safety.buildCrisisPayload() : { triggered: false };

  res.status(201).json({ success: true, data: { analysis: toDto(analysis, resources), crisis } });
};

exports.list = async (req, res) => {
  const items = await AIAnalysis.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10);
  res.json({ success: true, data: { analyses: items.map((a) => toDto(a)) } });
};

exports.getOne = async (req, res) => {
  const analysis = await AIAnalysis.findOne({ _id: req.params.id, userId: req.user._id });
  if (!analysis) throw new AppError('Analysis not found', 404);
  const rows = await Recommendation.find({ analysisId: analysis._id }).populate('resourceId');
  res.json({ success: true, data: { analysis: toDto(analysis, rows.map((r) => r.resourceId).filter(Boolean)) } });
};
