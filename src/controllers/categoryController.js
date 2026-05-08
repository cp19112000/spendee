// src/controllers/categoryController.js
const { sql, getPool } = require('../config/database');

const getDanhMuc = async (req, res) => {
    try {
        const { maNguoiDung, loaiDanhMuc } = req.query;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('LoaiDanhMuc', sql.VarChar(20),  loaiDanhMuc || null)
            .execute('sp_LayDanhMuc');

        res.json({
            success: true,
            data:    result.recordset,
            total:   result.recordset.length
        });
    } catch (err) {
        console.error('Lỗi getDanhMuc:', err);
        res.status(500).json({ success: false, message: 'Không thể tải danh mục' });
    }
};

const taoDanhMuc = async (req, res) => {
    try {
        const { maNguoiDung, tenDanhMuc, loaiDanhMuc, bieuTuong, mauSac } = req.body;

        if (!maNguoiDung || !tenDanhMuc || !loaiDanhMuc) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung',  sql.VarChar(128),  maNguoiDung)
            .input('TenDanhMuc',   sql.NVarChar(100), tenDanhMuc)
            .input('LoaiDanhMuc',  sql.VarChar(20),   loaiDanhMuc)
            .input('BieuTuong',    sql.NVarChar(10),  bieuTuong || '📂')
            .input('MauSac',       sql.VarChar(20),   mauSac || '#6C5CE7')
            .execute('sp_TaoDanhMuc');

        res.status(201).json({
            success: true,
            data: result.recordset[0],
            message: 'Tạo danh mục thành công'
        });
    } catch (err) {
        console.error('Lỗi taoDanhMuc:', err.message);
        res.status(500).json({ success: false, message: 'Không thể tạo danh mục: ' + err.message });
    }
};

const capNhatDanhMuc = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung, tenDanhMuc, bieuTuong, mauSac } = req.body;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaDanhMuc',   sql.Int,          parseInt(id))
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('TenDanhMuc',  sql.NVarChar(100),tenDanhMuc)
            .input('BieuTuong',   sql.NVarChar(10), bieuTuong)
            .input('MauSac',      sql.VarChar(20),  mauSac)
            .execute('sp_CapNhatDanhMuc');

        res.json({ success: true, message: 'Cập nhật danh mục thành công' });
    } catch (err) {
        console.error('Lỗi capNhatDanhMuc:', err.message);
        res.status(500).json({ success: false, message: 'Không thể cập nhật danh mục: ' + err.message });
    }
};

const xoaDanhMuc = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung } = req.body;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaDanhMuc',   sql.Int,          parseInt(id))
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_XoaDanhMuc');

        res.json({ success: true, message: 'Xóa danh mục thành công' });
    } catch (err) {
        console.error('Lỗi xoaDanhMuc:', err.message);
        res.status(500).json({ success: false, message: 'Không thể xóa danh mục: ' + err.message });
    }
};

module.exports = { getDanhMuc, taoDanhMuc, capNhatDanhMuc, xoaDanhMuc };
