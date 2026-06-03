const express = require('express');
const router = express.Router();
const { getStats, getEmployees, getActivity, updateEmployee } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/stats', protect, adminOnly, getStats);
router.get('/employees', protect, adminOnly, getEmployees);
router.get('/activity', protect, adminOnly, getActivity);
router.put('/employees/:id', protect, adminOnly, updateEmployee);

module.exports = router;
