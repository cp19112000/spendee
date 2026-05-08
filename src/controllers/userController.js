// src/controllers/userController.js
const { sql, getPool } = require('../config/database');

/**
 * GET /api/v1/users/:maNguoiDung
 * Lấy thông tin user
 */
const getThongTinUser = async (req, res) => {
    try {
        const { maNguoiDung } = req.params;
        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_LayThongTinUser');

        if (!result.recordset.length) {
            return res.status(404).json({ success: false, message: 'User không tồn tại' });
        }

        res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        console.error('Lỗi getThongTinUser:', err);
        res.status(500).json({ success: false, message: 'Không thể tải thông tin người dùng' });
    }
};

/**
 * POST /api/v1/users/premium
 * Nâng cấp Premium (giả lập thanh toán)
 */
const nangCapPremium = async (req, res) => {
    try {
        const { maNguoiDung, goiCuoc } = req.body;

        if (!maNguoiDung || !goiCuoc) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung hoặc goiCuoc' });
        }

        if (!['1month', '12months', 'lifetime'].includes(goiCuoc)) {
            return res.status(400).json({ success: false, message: 'goiCuoc không hợp lệ' });
        }

        // Giả lập xử lý thanh toán 2 giây
        await new Promise(r => setTimeout(r, 2000));

        // 90% thành công khi demo
        const success = Math.random() > 0.1;

        if (!success) {
            return res.status(400).json({
                success: false,
                message: 'Thanh toán thất bại. Vui lòng thử lại.'
            });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('GoiCuoc',     sql.VarChar(20),  goiCuoc)
            .execute('sp_NangCapPremium');

        res.json({
            success: true,
            data:    result.recordset[0],
            message: 'Nâng cấp Premium thành công! 🎉'
        });

    } catch (err) {
        console.error('Lỗi nangCapPremium:', err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra khi nâng cấp. Vui lòng thử lại.' });
    }
};

module.exports = { getThongTinUser, nangCapPremium };
