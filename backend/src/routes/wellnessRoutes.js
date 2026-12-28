const express = require('express');
const { param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { listWellness, getWellness } = require('../controllers/wellnessController');
const { CATEGORIES } = require('../models/WellnessResource');

const router = express.Router();
router.use(protect);

router.get(
  '/',
  [
    query('category').optional().isIn(CATEGORIES).withMessage('Unknown category'),
    query('tag').optional().isString().isLength({ max: 40 }).withMessage('Invalid tag'),
  ],
  validate,
  listWellness
);

router.get('/:id', [param('id').isMongoId().withMessage('Invalid suggestion id')], validate, getWellness);

module.exports = router;
