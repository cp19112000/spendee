// src/routes/activityRoutes.js
const express = require('express');
const router  = express.Router();
const sessionAuth = require('../middleware/sessionAuth');
const { getThongKe, getThongBao, docThongBao, docTatCaThongBao } = require('../controllers/activityController');

router.use(sessionAuth);

router.get('/stats',                    getThongKe);
router.get('/notifications',            getThongBao);
router.put('/notifications/read-all',   docTatCaThongBao);
router.put('/notifications/:id/read',   docThongBao);

module.exports = router;
