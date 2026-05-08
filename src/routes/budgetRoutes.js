// src/routes/budgetRoutes.js
const express = require('express');
const router  = express.Router();
const sessionAuth = require('../middleware/sessionAuth');
const {
    getTienTrinhNganSach,
    taoNganSach,
    capNhatNganSach,
    xoaNganSach
} = require('../controllers/budgetController');

router.use(sessionAuth);

router.get('/progress', getTienTrinhNganSach);
router.post('/',        taoNganSach);
router.put('/:id',      capNhatNganSach);
router.delete('/:id',   xoaNganSach);

module.exports = router;
