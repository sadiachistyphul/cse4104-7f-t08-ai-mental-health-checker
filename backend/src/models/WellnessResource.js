const mongoose = require('mongoose');

const CATEGORIES = ['breathing', 'journaling', 'sleep-routine', 'mindfulness', 'breaks', 'movement', 'social-support'];

const wellnessResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, required: true, trim: true },
    instructions: { type: String, required: true, trim: true },
    tags: { type: [String], default: [], set: (arr) => arr.map((t) => String(t).toLowerCase().trim()) },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

wellnessResourceSchema.index({ tags: 1 });

module.exports = mongoose.model('WellnessResource', wellnessResourceSchema);
module.exports.CATEGORIES = CATEGORIES;
