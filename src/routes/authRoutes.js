// src/routes/authRoutes.js
const express = require('express');
const router  = express.Router();
const { sendOTP, verifyOTP, registerUser, logout } = require('../controllers/authController');

router.post('/send-otp',     sendOTP);
router.post('/verify-otp',   verifyOTP);
router.post('/register',     registerUser);
router.post('/logout',       logout);

module.exports = router;
