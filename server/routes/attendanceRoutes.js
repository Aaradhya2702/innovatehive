const express = require('express');
const router = express.Router();
const { checkIn, checkOut, getAttendance, getTodayAttendance } = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

router.post('/checkin', protect, checkIn);
router.post('/checkout', protect, checkOut);
router.get('/', protect, getAttendance);
router.get('/today', protect, getTodayAttendance);

module.exports = router;
