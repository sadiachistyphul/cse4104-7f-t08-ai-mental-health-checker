require('dotenv').config({ quiet: true });
const { generateReflection } = require('../src/services/aiService');

// Made-up test data only
const entries = [
  { entryDate: '2026-12-30', moodLevel: 2, stressLevel: 4, sleepHours: 5, reflectionText: 'Exam week, hard to sleep.' },
  { entryDate: '2026-12-29', moodLevel: 4, stressLevel: 2, sleepHours: 7, reflectionText: 'Had a nice walk.' },
];

generateReflection({ entries, assessment: null, days: 7 }).then((r) => console.log(r));
