const mongoose = require('mongoose');

const safetyEventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  moodId: { type: mongoose.Schema.Types.ObjectId, ref: 'MoodEntry' },
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment' },
  triggerType: { type: String, required: true, enum: ['mood_reflection', 'assessment_item'] },
  shownAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('SafetyEvent', safetyEventSchema);
