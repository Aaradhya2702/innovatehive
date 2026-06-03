const express = require('express');
const router = express.Router();
const { login, register, getMe, updateStatus } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/register', register);
router.get('/me', protect, getMe);
router.put('/status', protect, updateStatus);

module.exports = router;
