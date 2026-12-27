const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { getMe, updateMe, changePassword, deleteMe } = require('../controllers/userController');

const router = express.Router();

router.use(protect);

router.get('/me', getMe);

router.put(
  '/me',
  [
    body('name').isString().withMessage('Name must be text').trim()
      .isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  ],
  validate,
  updateMe
);

router.put(
  '/me/password',
  [
    body('currentPassword').isString().withMessage('Current password must be text')
      .notEmpty().withMessage('Current password is required'),
    body('newPassword').isString().withMessage('New password must be text')
      .isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters')
      .matches(/[A-Za-z]/).withMessage('Password must contain at least one letter')
      .matches(/\d/).withMessage('Password must contain at least one number'),
  ],
  validate,
  changePassword
);

router.delete(
  '/me',
  [
    body('password').isString().withMessage('Password must be text')
      .notEmpty().withMessage('Password is required to delete your account'),
  ],
  validate,
  deleteMe
);

module.exports = router;
