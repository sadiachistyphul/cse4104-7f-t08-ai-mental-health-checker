const { CrisisContact, SafetyEvent } = require('../models');
const { CRISIS_MESSAGE } = require('../utils/constants');

const PHRASES = [
  'kill myself', 'killing myself', 'end my life', 'ending my life', 'take my own life',
  'suicide', 'suicidal', 'want to die', 'wanna die', 'better off dead',
  'hurt myself', 'hurting myself', 'harm myself', 'harming myself',
  'self harm', 'selfharm', 'no reason to live', 'end it all',
  'dont want to live', 'do not want to live',
];

const normalize = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Rule-based check on free text (used for mood reflections in B7).
exports.checkText = (text) => {
  const padded = ` ${normalize(text)} `;
  return PHRASES.some((p) => padded.includes(` ${p} `));
};

// True when the self-harm question (PHQ-9 item 9) has any answer above 0.
exports.checkAssessment = (byId, answers) =>
  answers.some((a) => byId.get(String(a.questionId)).isSelfHarmItem && Number(a.value) > 0);

exports.buildCrisisPayload = async () => {
  const contacts = await CrisisContact.find({ isActive: true })
    .select('name phone description -_id')
    .lean();
  return { triggered: true, message: CRISIS_MESSAGE, contacts };
};

exports.recordEvent = (data) => SafetyEvent.create(data);
