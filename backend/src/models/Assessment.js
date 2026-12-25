const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questionnaireId: { type: mongoose.Schema.Types.ObjectId, ref: 'Questionnaire', required: true },
  bandId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScoreBand', required: true },
  totalScore: { type: Number, required: true, min: 0 },
  takenAt: { type: Date, default: Date.now },
});

assessmentSchema.index({ userId: 1, takenAt: -1 });

module.exports = mongoose.model('Assessment', assessmentSchema);
