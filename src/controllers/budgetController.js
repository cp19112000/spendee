// src/controllers/budgetController.js
const { sql, getPool } = require('../config/database');

/**
 * GET /api/v1/budgets/progress
 * Lấy tiến trình ngân sách theo tháng
 */
const getTienTrinhNganSach = async (req, res) => {
    try {
        const { maNguoiDung, thangNam } = req.query;

        if (!maNguoiDung || !thangNam) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung hoặc thangNam' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('ThangNam', sql.VarChar(7), thangNam)
            .execute('sp_LayTienTrinhNganSach');

        const tongNganSach = result.recordset.reduce((sum, b) => sum + b.GioiHanChiTieu, 0);
        const tongDaChi    = result.recordset.reduce((sum, b) => sum + parseFloat(b.SoTienDaChi || 0), 0);

        res.json({
            success: true,
            data: {
                thangNam,
                tongNganSach,
                tongDaChi,
                conLai:   tongNganSach - tongDaChi,
                chiTiet:  result.recordset
            }
        });

    } catch (err) {
        console.error('Lỗi getTienTrinhNganSach:', err.message);
        res.status(500).json({ success: false, message: 'Không thể tải tiến trình ngân sách: ' + err.message });
    }
};

/**
 * POST /api/v1/budgets
 * Tạo ngân sách mới
 */
const taoNganSach = async (req, res) => {
    try {
        const { maNguoiDung, tenNganSach, maDanhMuc, gioiHanChiTieu, thangNam, chuKy, ngayBatDau } = req.body;

        if (!maNguoiDung || !tenNganSach || !maDanhMuc || !gioiHanChiTieu || !thangNam) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung',    sql.VarChar(128),  maNguoiDung)
            .input('TenNganSach',    sql.NVarChar(100), tenNganSach)
            .input('MaDanhMuc',      sql.Int,           parseInt(maDanhMuc))
            .input('GioiHanChiTieu', sql.BigInt,        parseInt(gioiHanChiTieu))
            .input('ThangNam',       sql.VarChar(7),    thangNam)
            .input('ChuKy',          sql.VarChar(20),   chuKy || 'Monthly')
            .input('NgayBatDau',     sql.Date,          ngayBatDau ? new Date(ngayBatDau) : null)
            .execute('sp_TaoNganSach');

        res.status(201).json({
            success: true,
            data:    result.recordset[0],
            message: 'Tạo ngân sách thành công'
        });

    } catch (err) {
        console.error('Lỗi taoNganSach:', err);
        res.status(500).json({ success: false, message: 'Không thể tạo ngân sách' });
    }
};

/**
 * PUT /api/v1/budgets/:id
 * Cập nhật ngân sách
 */
const capNhatNganSach = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung, tenNganSach, gioiHanChiTieu, maDanhMuc } = req.body;

        const pool = await getPool();
        await pool.request()
            .input('MaNganSach',     sql.Int,          parseInt(id))
            .input('MaNguoiDung',    sql.VarChar(128), maNguoiDung)
            .input('TenNganSach',    sql.NVarChar(100),tenNganSach)
            .input('GioiHanChiTieu', sql.BigInt,       parseInt(gioiHanChiTieu))
            .input('MaDanhMuc',      sql.Int,          parseInt(maDanhMuc))
            .execute('sp_CapNhatNganSach');

        res.json({ success: true, message: 'Cập nhật ngân sách thành công' });
    } catch (err) {
        console.error('Lỗi capNhatNganSach:', err);
        res.status(500).json({ success: false, message: 'Không thể cập nhật ngân sách' });
    }
};

/**
 * DELETE /api/v1/budgets/:id
 * Xóa mềm ngân sách
 */
const xoaNganSach = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung } = req.body;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaNganSach',  sql.Int,          parseInt(id))
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_XoaNganSach');

        res.json({ success: true, message: 'Xóa ngân sách thành công' });
    } catch (err) {
        console.error('Lỗi xoaNganSach:', err);
        res.status(500).json({ success: false, message: 'Không thể xóa ngân sách' });
    }
};

module.exports = { getTienTrinhNganSach, taoNganSach, capNhatNganSach, xoaNganSach };
