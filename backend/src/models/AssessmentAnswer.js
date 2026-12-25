const mongoose = require('mongoose');

const assessmentAnswerSchema = new mongoose.Schema({
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  value: {
    type: Number,
    required: true,
    min: 0,
    max: 3,
    validate: { validator: Number.isInteger, message: 'Answer must be a whole number' },
  },
});

assessmentAnswerSchema.index({ assessmentId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('AssessmentAnswer', assessmentAnswerSchema);
