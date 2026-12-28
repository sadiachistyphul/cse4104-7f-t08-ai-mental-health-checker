const AppError = require('../utils/AppError');
const { Question, ScoreBand } = require('../models');

exports.calculate = async (questionnaireId, answers) => {
  const questions = await Question.find({ questionnaireId }).sort({ orderNo: 1 });
  if (questions.length === 0) throw new AppError('This questionnaire has no questions yet', 404);

  const byId = new Map(questions.map((q) => [String(q._id), q]));
  const seen = new Set();

  for (const a of answers) {
    const id = String(a.questionId);
    if (!byId.has(id)) throw new AppError('One of the answers does not belong to this questionnaire', 400);
    if (seen.has(id)) throw new AppError('Each question can only be answered once', 400);
    seen.add(id);
  }
  if (seen.size !== questions.length) {
    throw new AppError(`Please answer all ${questions.length} questions`, 400);
  }

  const totalScore = answers.reduce((sum, a) => sum + Number(a.value), 0);

  const band = await ScoreBand.findOne({
    questionnaireId,
    minScore: { $lte: totalScore },
    maxScore: { $gte: totalScore },
  });
  if (!band) throw new AppError('Could not find a result band for this score', 500);

  return { byId, totalScore, band };
};
