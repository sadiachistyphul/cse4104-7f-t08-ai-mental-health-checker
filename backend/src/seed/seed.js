require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { Questionnaire, Question, ScoreBand, CrisisContact, WellnessResource } = require('../models');
const data = require('../../../database/seed/questionnaires.seed');
const wellness = require('../../../database/seed/wellness.seed');

(async () => {
  await connectDB();

  for (const item of data.questionnaires) {
    const q = await Questionnaire.findOneAndUpdate(
      { code: item.code },
      {
        code: item.code,
        title: item.title,
        description: item.description,
        limitations: item.limitations,
        maxScore: item.maxScore,
        isActive: true,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    for (const qu of item.questions) {
      await Question.updateOne(
        { questionnaireId: q._id, orderNo: qu.orderNo },
        { $set: { questionText: qu.text, isSelfHarmItem: !!qu.isSelfHarmItem } },
        { upsert: true }
      );
    }

    for (const b of item.bands) {
      await ScoreBand.updateOne(
        { questionnaireId: q._id, label: b.label },
        { $set: { minScore: b.minScore, maxScore: b.maxScore, guidanceText: b.guidanceText, isConcerning: b.isConcerning } },
        { upsert: true }
      );
    }
    console.log(`Seeded ${item.code}: ${item.questions.length} questions, ${item.bands.length} bands`);
  }

  for (const c of data.crisisContacts) {
    await CrisisContact.updateOne({ name: c.name }, { $set: { ...c, isActive: true } }, { upsert: true });
  }

  for (const w of wellness) {
    await WellnessResource.updateOne({ title: w.title }, { $set: { ...w, isActive: true } }, { upsert: true });
  }
  console.log(`Seeded ${wellness.length} wellness suggestions`);

  console.log('Seeding finished');
  await mongoose.disconnect();
})().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
