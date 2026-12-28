const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { create, list, getOne } = require('../controllers/assessmentController');

const router = express.Router();
router.use(protect);

router.post(
  '/',
  [
    body('questionnaireId').isMongoId().withMessage('Invalid questionnaire id'),
    body('answers').isArray({ min: 1, max: 30 }).withMessage('Answers must be a list'),
    body('answers.*.questionId').isMongoId().withMessage('Each answer needs a valid question id'),
    body('answers.*.value')
      .isInt({ min: 0, max: 3 }).withMessage('Each answer must be a whole number from 0 to 3')
      .toInt(),
  ],
  validate,
  create
);

router.get(
  '/',
  [query('questionnaireId').optional().isMongoId().withMessage('Invalid questionnaire id')],
  validate,
  list
);

router.get('/:id', [param('id').isMongoId().withMessage('Invalid assessment id')], validate, getOne);

module.exports = router;
