const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { create, list, getOne } = require('../controllers/aiController');

const router = express.Router();
router.use(protect);

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => String(req.user._id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'AI limit reached. Please try again in 15 minutes.' },
});

router.post('/analysis', aiLimiter,
  [body('days').custom((v) => v === 7 || v === 30).withMessage('Days must be 7 or 30')],
  validate, create);
router.get('/analysis', list);
router.get('/analysis/:id', [param('id').isMongoId().withMessage('Invalid analysis id')], validate, getOne);

module.exports = router;
