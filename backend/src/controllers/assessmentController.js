const {
  Assessment, AssessmentAnswer, Questionnaire, ActivityLog,
} = require('../models');
const AppError = require('../utils/AppError');
const scoring = require('../services/scoringService');
const safety = require('../services/safetyService');
const { DISCLAIMER, PROFESSIONAL_HELP_TEXT } = require('../utils/constants');

exports.create = async (req, res) => {
  const { questionnaireId, answers } = req.body;

  const questionnaire = await Questionnaire.findOne({ _id: questionnaireId, isActive: true });
  if (!questionnaire) throw new AppError('Questionnaire not found', 404);

  const { byId, totalScore, band } = await scoring.calculate(questionnaire._id, answers);

  const assessment = await Assessment.create({
    userId: req.user._id,
    questionnaireId: questionnaire._id,
    bandId: band._id,
    totalScore,
  });

  try {
    await AssessmentAnswer.insertMany(
      answers.map((a) => ({ assessmentId: assessment._id, questionId: a.questionId, value: a.value }))
    );
  } catch (err) {
    await Assessment.deleteOne({ _id: assessment._id });
    throw err;
  }

  let crisis = { triggered: false };
  if (safety.checkAssessment(byId, answers)) {
    await safety.recordEvent({
      userId: req.user._id,
      assessmentId: assessment._id,
      triggerType: 'assessment_item',
    });
    crisis = await safety.buildCrisisPayload();
  }

  await ActivityLog.create({ userId: req.user._id, action: 'assessment_completed' });

  res.status(201).json({
    success: true,
    message: 'Assessment saved',
    data: {
      assessment: {
        id: assessment._id,
        questionnaire: { code: questionnaire.code, title: questionnaire.title },
        totalScore,
        maxScore: questionnaire.maxScore,
        takenAt: assessment.takenAt,
      },
      result: { label: band.label, guidanceText: band.guidanceText, isConcerning: band.isConcerning },
      professionalHelp: band.isConcerning ? PROFESSIONAL_HELP_TEXT : null,
      limitations: questionnaire.limitations,
      disclaimer: DISCLAIMER,
      crisis,
    },
  });
};

exports.list = async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.questionnaireId) filter.questionnaireId = req.query.questionnaireId;

  const items = await Assessment.find(filter)
    .sort({ takenAt: -1 })
    .limit(100)
    .populate('questionnaireId', 'code title maxScore')
    .populate('bandId', 'label isConcerning')
    .lean();

  res.json({
    success: true,
    data: {
      assessments: items.map((a) => ({
        id: a._id,
        questionnaire: a.questionnaireId
          ? { code: a.questionnaireId.code, title: a.questionnaireId.title, maxScore: a.questionnaireId.maxScore }
          : null,
        totalScore: a.totalScore,
        label: a.bandId ? a.bandId.label : null,
        isConcerning: a.bandId ? a.bandId.isConcerning : false,
        takenAt: a.takenAt,
      })),
    },
  });
};

exports.getOne = async (req, res) => {
  const a = await Assessment.findOne({ _id: req.params.id, userId: req.user._id })
    .populate('questionnaireId', 'code title maxScore limitations')
    .populate('bandId', 'label guidanceText isConcerning')
    .lean();
  if (!a) throw new AppError('Assessment not found', 404);

  const rows = await AssessmentAnswer.find({ assessmentId: a._id })
    .populate('questionId', 'questionText orderNo')
    .lean();
  const answers = rows
    .filter((r) => r.questionId)
    .map((r) => ({ orderNo: r.questionId.orderNo, question: r.questionId.questionText, value: r.value }))
    .sort((x, y) => x.orderNo - y.orderNo);

  res.json({
    success: true,
    data: {
      assessment: {
        id: a._id,
        questionnaire: a.questionnaireId,
        totalScore: a.totalScore,
        takenAt: a.takenAt,
        result: a.bandId,
        answers,
        disclaimer: DISCLAIMER,
      },
    },
  });
};
