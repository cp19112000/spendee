// src/routes/categoryRoutes.js
const express = require('express');
const router  = express.Router();
const sessionAuth = require('../middleware/sessionAuth');
const { getDanhMuc, taoDanhMuc, capNhatDanhMuc, xoaDanhMuc } = require('../controllers/categoryController');

router.use(sessionAuth);

router.get('/',    getDanhMuc);
router.post('/',   taoDanhMuc);
router.put('/:id', capNhatDanhMuc);
router.delete('/:id', xoaDanhMuc);

module.exports = router;
