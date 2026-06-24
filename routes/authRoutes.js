const express = require('express');
const router = express.Router();

const { register, login, logout, getProfile } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Register
router.post('/register', register);

// Login
router.post('/login', login);
router.post('/logout', logout);

// Profile (protected)
router.get('/profile', verifyToken, getProfile);

module.exports = router;