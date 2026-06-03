const express = require('express');
const router = express.Router();
const { applyLeave, getLeaves, reviewLeave } = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/', protect, applyLeave);
router.get('/', protect, getLeaves);
router.put('/:id', protect, adminOnly, reviewLeave);

module.exports = router;
