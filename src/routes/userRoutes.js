// src/routes/userRoutes.js
const express = require('express');
const router  = express.Router();
const sessionAuth = require('../middleware/sessionAuth');
const { getThongTinUser, nangCapPremium } = require('../controllers/userController');

router.use(sessionAuth);

router.post('/premium',       nangCapPremium);
router.get('/:maNguoiDung',   getThongTinUser);

module.exports = router;
