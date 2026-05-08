// src/routes/transactionRoutes.js
const express = require('express');
const router  = express.Router();
const sessionAuth = require('../middleware/sessionAuth');
const {
    getDanhSachGiaoDich,
    taoGiaoDich,
    capNhatGiaoDich,
    xoaGiaoDich
} = require('../controllers/transactionController');

router.use(sessionAuth);

router.get('/',       getDanhSachGiaoDich);
router.post('/',      taoGiaoDich);
router.put('/:id',    capNhatGiaoDich);
router.delete('/:id', xoaGiaoDich);

module.exports = router;
