const mongoose = require('mongoose');

const scoreBandSchema = new mongoose.Schema({
  questionnaireId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Questionnaire',
    required: true,
    index: true,
  },
  minScore: { type: Number, required: true, min: 0 },
  maxScore: {
    type: Number,
    required: true,
    validate: {
      validator: function (v) {
        return v >= this.minScore;
      },
      message: 'maxScore must be greater than or equal to minScore',
    },
  },
  label: { type: String, required: true, trim: true },
  guidanceText: { type: String, required: true },
  isConcerning: { type: Boolean, default: false },
});

module.exports = mongoose.model('ScoreBand', scoreBandSchema);
