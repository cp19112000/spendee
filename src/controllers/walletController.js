// src/controllers/walletController.js
const { sql, getPool } = require('../config/database');

/**
 * GET /api/v1/wallets
 * Lấy danh sách ví của user
 */
const getDanhSachVi = async (req, res) => {
    try {
        const { maNguoiDung } = req.query;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_LayDanhSachVi');

        // Tính tổng tài sản
        const tongTaiSan = result.recordset.reduce((sum, vi) => sum + vi.SoDu, 0);

        res.json({
            success:   true,
            data:      result.recordset,
            tongTaiSan
        });
    } catch (err) {
        console.error('Lỗi getDanhSachVi:', err);
        res.status(500).json({ success: false, message: 'Không thể tải danh sách ví' });
    }
};

/**
 * POST /api/v1/wallets
 * Tạo ví mới
 */
const taoVi = async (req, res) => {
    try {
        const { maNguoiDung, tenTaiKhoan, loaiTaiKhoan, soDuBanDau = 0, bieuTuong, mauSac } = req.body;

        if (!maNguoiDung || !tenTaiKhoan || !loaiTaiKhoan) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung',  sql.VarChar(128),  maNguoiDung)
            .input('TenTaiKhoan',  sql.NVarChar(100), tenTaiKhoan)
            .input('LoaiTaiKhoan', sql.NVarChar(50),  loaiTaiKhoan)
            .input('SoDuBanDau',   sql.BigInt,        parseInt(soDuBanDau) || 0)
            .input('BieuTuong',    sql.NVarChar(100), bieuTuong || null)
            .input('MauSac',       sql.VarChar(20),   mauSac || null)
            .execute('sp_TaoVi');

        res.status(201).json({
            success: true,
            data:    result.recordset[0],
            message: 'Tạo ví thành công'
        });
    } catch (err) {
        console.error('Lỗi taoVi:', err);
        res.status(500).json({ success: false, message: 'Không thể tạo ví mới' });
    }
};

/**
 * PUT /api/v1/wallets/:id
 * Cập nhật thông tin ví
 */
const capNhatVi = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung, tenTaiKhoan, loaiTaiKhoan, bieuTuong, mauSac } = req.body;

        const pool = await getPool();
        await pool.request()
            .input('MaTaiKhoan',  sql.Int,           parseInt(id))
            .input('MaNguoiDung', sql.VarChar(128),  maNguoiDung)
            .input('TenTaiKhoan', sql.NVarChar(100), tenTaiKhoan)
            .input('LoaiTaiKhoan',sql.NVarChar(50),  loaiTaiKhoan)
            .input('BieuTuong',   sql.NVarChar(100), bieuTuong || null)
            .input('MauSac',      sql.VarChar(20),   mauSac || null)
            .execute('sp_CapNhatVi');

        res.json({ success: true, message: 'Cập nhật ví thành công' });
    } catch (err) {
        console.error('Lỗi capNhatVi:', err);
        res.status(500).json({ success: false, message: 'Không thể cập nhật ví' });
    }
};

/**
 * DELETE /api/v1/wallets/:id
 * Xóa mềm ví (kiểm tra ràng buộc giao dịch)
 */
const xoaVi = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung } = req.body;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaTaiKhoan',  sql.Int,          parseInt(id))
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_XoaVi');

        res.json({ success: true, message: 'Xóa ví thành công' });
    } catch (err) {
        console.error('Lỗi xoaVi:', err);
        if (err.message && err.message.includes('giao dịch')) {
            return res.status(400).json({ success: false, message: 'Ví này có giao dịch. Vui lòng chọn xóa hoặc chuyển giao dịch sang ví khác trước.' });
        }
        res.status(500).json({ success: false, message: 'Không thể xóa ví' });
    }
};

/**
 * POST /api/v1/wallets/link-bank
 * Liên kết tài khoản ngân hàng
 */
const lienKetNganHang = async (req, res) => {
    try {
        const { maNguoiDung, tenNganHang, soTaiKhoan, chuTaiKhoan, soDuBanDau = 0 } = req.body;

        if (!maNguoiDung || !tenNganHang || !soTaiKhoan) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin liên kết' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung',  sql.VarChar(128), maNguoiDung)
            .input('TenNganHang',  sql.NVarChar(100), tenNganHang)
            .input('SoTaiKhoan',   sql.VarChar(50),  soTaiKhoan)
            .input('ChuTaiKhoan',  sql.NVarChar(100), chuTaiKhoan)
            .input('SoDuBanDau',   sql.BigInt,       parseInt(soDuBanDau) || 0)
            .execute('sp_LienKetNganHang');

        res.status(201).json({
            success: true,
            data:    result.recordset[0],
            message: 'Liên kết ngân hàng thành công'
        });
    } catch (err) {
        console.error('Lỗi lienKetNganHang:', err);
        res.status(500).json({ success: false, message: 'Không thể liên kết ngân hàng. Vui lòng thử lại.' });
    }
};

/**
 * DELETE /api/v1/wallets/:id/with-transactions
 * Xóa ví kèm xử lý giao dịch (xóa hoặc chuyển sang ví khác)
 */
const xoaViCoXuLyGiaoDich = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung, hanhDong, maTaiKhoanMoi } = req.body;

        if (!maNguoiDung || !hanhDong) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
        }

        if (!['DeleteTransactions', 'TransferTransactions'].includes(hanhDong)) {
            return res.status(400).json({ success: false, message: 'hanhDong không hợp lệ' });
        }

        if (hanhDong === 'TransferTransactions' && !maTaiKhoanMoi) {
            return res.status(400).json({ success: false, message: 'Phải chọn ví đích để chuyển giao dịch' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaTaiKhoan',    sql.Int,          parseInt(id))
            .input('MaNguoiDung',   sql.VarChar(128), maNguoiDung)
            .input('HanhDong',      sql.VarChar(30),  hanhDong)
            .input('MaTaiKhoanMoi', sql.Int,          maTaiKhoanMoi ? parseInt(maTaiKhoanMoi) : null)
            .execute('sp_XoaViCoXuLyGiaoDich');

        res.json({ success: true, message: 'Đã xóa ví và xử lý giao dịch' });
    } catch (err) {
        console.error('Lỗi xoaViCoXuLyGiaoDich:', err);
        res.status(500).json({ success: false, message: 'Không thể xóa ví. Vui lòng thử lại.' });
    }
};

module.exports = { getDanhSachVi, taoVi, capNhatVi, xoaVi, lienKetNganHang, xoaViCoXuLyGiaoDich };
