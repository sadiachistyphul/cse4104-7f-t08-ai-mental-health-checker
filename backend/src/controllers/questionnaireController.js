const { Questionnaire, Question } = require('../models');
const AppError = require('../utils/AppError');
const { ANSWER_OPTIONS } = require('../utils/constants');

exports.list = async (req, res) => {
  const items = await Questionnaire.find({ isActive: true }).sort({ code: 1 }).lean();
  const counts = await Question.aggregate([{ $group: { _id: '$questionnaireId', n: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));

  res.json({
    success: true,
    data: {
      questionnaires: items.map((q) => ({
        id: q._id,
        code: q.code,
        title: q.title,
        description: q.description,
        limitations: q.limitations,
        maxScore: q.maxScore,
        questionCount: countMap.get(String(q._id)) || 0,
      })),
    },
  });
};

exports.getOne = async (req, res) => {
  const q = await Questionnaire.findOne({ _id: req.params.id, isActive: true }).lean();
  if (!q) throw new AppError('Questionnaire not found', 404);

  const questions = await Question.find({ questionnaireId: q._id }).sort({ orderNo: 1 }).lean();

  res.json({
    success: true,
    data: {
      questionnaire: {
        id: q._id, code: q.code, title: q.title, description: q.description,
        limitations: q.limitations, maxScore: q.maxScore,
      },
      answerOptions: ANSWER_OPTIONS,
      questions: questions.map((x) => ({ id: x._id, orderNo: x.orderNo, text: x.questionText })),
    },
  });
};
