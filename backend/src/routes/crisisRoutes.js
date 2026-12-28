const express = require('express');
const { protect } = require('../middleware/auth');
const { listCrisisContacts } = require('../controllers/wellnessController');

const router = express.Router();
router.use(protect);
router.get('/', listCrisisContacts);

module.exports = router;
