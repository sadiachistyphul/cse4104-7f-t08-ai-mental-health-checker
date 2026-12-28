const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, restrictTo } = require('../middleware/auth');
const admin = require('../controllers/adminController');
const { CATEGORIES } = require('../models/WellnessResource');

const router = express.Router();
router.use(protect, restrictTo('admin'));

const id = param('id').isMongoId().withMessage('Invalid id');

const wellnessFields = (optional) => {
  const o = (c) => (optional ? c.optional() : c);
  return [
    o(body('title')).isString().trim().isLength({ min: 2, max: 120 }).withMessage('Title must be 2 to 120 characters'),
    o(body('category')).isIn(CATEGORIES).withMessage('Unknown category'),
    o(body('description')).isString().trim().notEmpty().withMessage('Description is required'),
    o(body('instructions')).isString().trim().notEmpty().withMessage('Instructions are required'),
    body('tags').optional().isArray({ max: 10 }).withMessage('Tags must be a list'),
    body('tags.*').optional().isString().isLength({ max: 40 }).withMessage('Each tag must be short text'),
    body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
  ];
};

const contactFields = (optional) => {
  const o = (c) => (optional ? c.optional() : c);
  return [
    o(body('name')).isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2 to 120 characters'),
    o(body('phone')).isString().trim().matches(/^[0-9+\-\s()]{3,20}$/).withMessage('Please enter a valid phone number'),
    body('description').optional().isString().isLength({ max: 300 }).withMessage('Description is too long'),
    body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
  ];
};

// users
router.get('/users', [query('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status')], validate, admin.listUsers);
router.patch('/users/:id/status', [id, body('status').isIn(['active', 'inactive']).withMessage('Status must be active or inactive')], validate, admin.setUserStatus);

// wellness library
router.post('/wellness-resources', wellnessFields(false), validate, admin.createWellness);
router.put('/wellness-resources/:id', [id, ...wellnessFields(true)], validate, admin.updateWellness);
router.delete('/wellness-resources/:id', [id], validate, admin.deleteWellness);

// crisis contacts
router.get('/crisis-contacts', admin.listContacts);
router.post('/crisis-contacts', contactFields(false), validate, admin.createContact);
router.put('/crisis-contacts/:id', [id, ...contactFields(true)], validate, admin.updateContact);
router.delete('/crisis-contacts/:id', [id], validate, admin.deleteContact);

// logs and statistics
router.get('/logs', [query('from').optional().isISO8601(), query('to').optional().isISO8601()], validate, admin.listLogs);
router.get('/stats', admin.stats);

module.exports = router;
