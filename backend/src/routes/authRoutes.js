const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { register, login, logout } = require('../controllers/authController');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

const registerRules = [
  body('name').isString().withMessage('Name must be text').trim()
    .isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  body('email').isString().withMessage('Email must be text').trim()
    .isEmail().withMessage('Please enter a valid email address'),
  body('password').isString().withMessage('Password must be text')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain at least one letter')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  body('consentAccepted').custom((v) => v === true)
    .withMessage('You must accept the consent and privacy notice'),
];

const loginRules = [
  body('email').isString().withMessage('Email must be text').trim()
    .isEmail().withMessage('Please enter a valid email address'),
  body('password').isString().withMessage('Password must be text')
    .notEmpty().withMessage('Password is required'),
];

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/logout', protect, logout);

module.exports = router;
