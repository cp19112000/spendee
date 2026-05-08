// src/middleware/sessionAuth.js - Middleware xác thực phiên đăng nhập
const { getPool } = require('../config/database');

async function sessionAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const sessionId = req.headers['x-session-id'] || req.query.sessionId;

    if (!authHeader && !sessionId) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized – Vui lòng đăng nhập để tiếp tục'
        });
    }

    if (authHeader && !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized – Token không hợp lệ'
        });
    }

    const userId = sessionId || (authHeader ? authHeader.replace('Bearer ', '') : null);
    if (userId) {
        try {
            const pool = await getPool();
            const result = await pool.request()
                .input('MaNguoiDung', userId)
                .query('SELECT MaNguoiDung FROM NguoiDung WHERE MaNguoiDung = @MaNguoiDung AND DaXoa = 0');
            if (result.recordset.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized – Phiên đăng nhập không hợp lệ'
                });
            }
        } catch (err) {
            console.warn('Session validation error:', err.message);
        }
    }

    next();
}

module.exports = sessionAuth;
