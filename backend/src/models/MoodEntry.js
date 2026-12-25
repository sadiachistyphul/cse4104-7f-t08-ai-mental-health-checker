const mongoose = require('mongoose');

const levelField = (label) => ({
  type: Number,
  required: [true, `${label} is required`],
  min: [1, `${label} must be between 1 and 5`],
  max: [5, `${label} must be between 1 and 5`],
  validate: { validator: Number.isInteger, message: `${label} must be a whole number` },
});

const moodEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    moodLevel: levelField('Mood level'),
    stressLevel: levelField('Stress level'),
    sleepHours: {
      type: Number,
      required: [true, 'Sleep hours is required'],
      min: [0, 'Sleep hours cannot be negative'],
      max: [24, 'Sleep hours cannot be more than 24'],
    },
    reflectionText: {
      type: String,
      trim: true,
      maxlength: [2000, 'Reflection must be at most 2000 characters'],
      default: '',
    },
    entryDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

moodEntrySchema.index({ userId: 1, entryDate: -1 });

module.exports = mongoose.model('MoodEntry', moodEntrySchema);
