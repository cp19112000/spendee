// src/routes/walletRoutes.js
const express = require('express');
const router  = express.Router();
const sessionAuth = require('../middleware/sessionAuth');
const {
    getDanhSachVi,
    taoVi,
    capNhatVi,
    xoaVi,
    lienKetNganHang,
    xoaViCoXuLyGiaoDich
} = require('../controllers/walletController');

router.use(sessionAuth);

router.get('/',                          getDanhSachVi);
router.post('/',                         taoVi);
router.put('/:id',                       capNhatVi);
router.delete('/:id',                    xoaVi);
router.post('/link-bank',                lienKetNganHang);
router.delete('/:id/with-transactions',  xoaViCoXuLyGiaoDich);

module.exports = router;
