// src/controllers/activityController.js
const { sql, getPool } = require('../config/database');

/**
 * GET /api/v1/activity/stats
 * Thống kê tháng: tổng thu, tổng chi, phân bổ theo danh mục
 */
const getThongKe = async (req, res) => {
    try {
        const { maNguoiDung, thangNam } = req.query;

        if (!maNguoiDung || !thangNam) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung hoặc thangNam' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('ThangNam',    sql.VarChar(7),   thangNam)
            .execute('sp_LayThongKe');

        res.json({
            success: true,
            data: {
                thangNam,
                tongHop:  result.recordsets[0][0],  // TongThu, TongChi, SoDuThang
                phanBoDM: result.recordsets[1]       // Phân bổ theo danh mục (Pie Chart)
            }
        });
    } catch (err) {
        console.error('Lỗi getThongKe:', err);
        res.status(500).json({ success: false, message: 'Không thể tải thống kê' });
    }
};

/**
 * GET /api/v1/activity/notifications
 * Lấy danh sách thông báo của user
 */
const getThongBao = async (req, res) => {
    try {
        const { maNguoiDung } = req.query;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_LayThongBao');

        const soChuaDoc = result.recordset.filter(n => !n.DaDoc).length;

        res.json({
            success: true,
            data:    result.recordset,
            soChuaDoc
        });
    } catch (err) {
        console.error('Lỗi getThongBao:', err);
        res.status(500).json({ success: false, message: 'Không thể tải thông báo' });
    }
};

/**
 * PUT /api/v1/activity/notifications/:id/read
 * Đánh dấu thông báo đã đọc
 */
const docThongBao = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung } = req.body;

        const pool = await getPool();
        await pool.request()
            .input('MaThongBao',  sql.Int,          parseInt(id))
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_DocThongBao');

        res.json({ success: true, message: 'Đã đánh dấu đọc' });
    } catch (err) {
        console.error('Lỗi docThongBao:', err);
        res.status(500).json({ success: false, message: 'Không thể cập nhật trạng thái thông báo' });
    }
};

/**
 * PUT /api/v1/activity/notifications/read-all
 * Đánh dấu toàn bộ thông báo đã đọc
 */
const docTatCaThongBao = async (req, res) => {
    try {
        const { maNguoiDung } = req.body;

        const pool = await getPool();
        await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_DocTatCaThongBao');

        res.json({ success: true, message: 'Đã đánh dấu đọc tất cả' });
    } catch (err) {
        console.error('Lỗi docTatCaThongBao:', err);
        res.status(500).json({ success: false, message: 'Không thể cập nhật thông báo' });
    }
};

module.exports = { getThongKe, getThongBao, docThongBao, docTatCaThongBao };
