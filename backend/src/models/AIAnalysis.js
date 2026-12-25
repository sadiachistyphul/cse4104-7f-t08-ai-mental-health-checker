const mongoose = require('mongoose');

const aiAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    moodId: { type: mongoose.Schema.Types.ObjectId, ref: 'MoodEntry' },
    assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment' },
    summaryText: { type: String, required: true },
    patternText: { type: String, default: '' },
    modelName: { type: String, default: 'rule-based' },
    usedFallback: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

aiAnalysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('AIAnalysis', aiAnalysisSchema);
