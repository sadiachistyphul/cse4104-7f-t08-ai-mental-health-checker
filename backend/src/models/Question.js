const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionnaireId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Questionnaire',
    required: true,
    index: true,
  },
  questionText: { type: String, required: true, trim: true },
  orderNo: { type: Number, required: true, min: 1 },
  isSelfHarmItem: { type: Boolean, default: false },
});

questionSchema.index({ questionnaireId: 1, orderNo: 1 }, { unique: true });

module.exports = mongoose.model('Question', questionSchema);
