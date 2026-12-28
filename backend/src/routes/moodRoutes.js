const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { create, list, getOne, update, remove } = require('../controllers/moodController');

const router = express.Router();
router.use(protect);

const level = (name, label, optional) => {
  const chain = optional ? body(name).optional() : body(name);
  return chain
    .isInt({ min: 1, max: 5 }).withMessage(`${label} must be a whole number from 1 to 5`)
    .toInt();
};

const sleep = (optional) => {
  const chain = optional ? body('sleepHours').optional() : body('sleepHours');
  return chain
    .isFloat({ min: 0, max: 24 }).withMessage('Sleep hours must be a number from 0 to 24')
    .toFloat();
};

const reflection = body('reflectionText').optional()
  .isString().withMessage('Reflection must be text')
  .isLength({ max: 2000 }).withMessage('Reflection must be at most 2000 characters');

const entryDate = body('entryDate').optional()
  .isISO8601().withMessage('Entry date must be a valid date');

const id = param('id').isMongoId().withMessage('Invalid mood entry id');

router.post(
  '/',
  [level('moodLevel', 'Mood level', false), level('stressLevel', 'Stress level', false), sleep(false), reflection, entryDate],
  validate,
  create
);

router.get(
  '/',
  [
    query('from').optional().isISO8601().withMessage('"from" must be a valid date'),
    query('to').optional().isISO8601().withMessage('"to" must be a valid date'),
    query('limit').optional().isInt({ min: 1, max: 365 }).withMessage('"limit" must be 1 to 365'),
  ],
  validate,
  list
);

router.get('/:id', [id], validate, getOne);

router.put(
  '/:id',
  [id, level('moodLevel', 'Mood level', true), level('stressLevel', 'Stress level', true), sleep(true), reflection, entryDate],
  validate,
  update
);

router.delete('/:id', [id], validate, remove);

module.exports = router;
