const express = require('express');
const router = express.Router();
const { createReport, getReports, getTodayReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createReport);
router.get('/', protect, getReports);
router.get('/today', protect, getTodayReport);

module.exports = router;
