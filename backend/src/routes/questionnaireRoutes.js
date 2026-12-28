const express = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { list, getOne } = require('../controllers/questionnaireController');

const router = express.Router();
router.use(protect);

router.get('/', list);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid questionnaire id')], validate, getOne);

module.exports = router;
