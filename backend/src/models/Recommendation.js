const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  analysisId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIAnalysis', required: true, index: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'WellnessResource', required: true },
});

recommendationSchema.index({ analysisId: 1, resourceId: 1 }, { unique: true });

module.exports = mongoose.model('Recommendation', recommendationSchema);
