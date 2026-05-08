// src/controllers/transactionController.js
const { sql, getPool } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

/**
 * Helper: Kiểm tra ngân sách và tạo cảnh báo nếu cần
 */
async function kiemTraNganSachCanhBao(maNguoiDung, ngayGiaoDich) {
    try {
        if (!maNguoiDung || !ngayGiaoDich) return;
        const d = new Date(ngayGiaoDich);
        const thangNam = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const pool = await getPool();
        await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('ThangNam', sql.VarChar(7), thangNam)
            .execute('sp_KiemTraNganSachCanhBao');
    } catch (err) {
        console.warn('Budget alert check skipped:', err.message);
    }
}

/**
 * GET /api/v1/transactions
 * Lấy danh sách giao dịch theo tháng, có phân trang
 */
const getDanhSachGiaoDich = async (req, res) => {
    try {
        const { maNguoiDung, thangNam, tuNgay, denNgay, maTaiKhoan, soTrang = 1 } = req.query;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .input('ThangNam',    sql.VarChar(7),   thangNam   || null)
            .input('TuNgay',      sql.Date,          tuNgay     || null)
            .input('DenNgay',     sql.Date,          denNgay    || null)
            .input('MaTaiKhoan',  sql.Int,           maTaiKhoan ? parseInt(maTaiKhoan) : null)
            .input('SoTrang',     sql.Int,           parseInt(soTrang))
            .input('SoLuong',     sql.Int,           20)
            .execute('sp_LayDanhSachGiaoDich');

        res.json({
            success: true,
            data:    result.recordset,
            total:   result.recordset.length,
            trang:   parseInt(soTrang)
        });

    } catch (err) {
        console.error('Lỗi getDanhSachGiaoDich:', err);
        res.status(500).json({ success: false, message: 'Không thể tải danh sách giao dịch' });
    }
};

/**
 * POST /api/v1/transactions
 * Tạo giao dịch mới (Income | Expense | Transfer)
 */
const taoGiaoDich = async (req, res) => {
    try {
        const {
            maNguoiDung, maTaiKhoan, maTaiKhoanDich, maDanhMuc,
            phanLoaiGiaoDich, soTien, ghiChu, nhanGD, ngayGiaoDich,
            lapLai = false, chuKyLapLai
        } = req.body;

        if (!maNguoiDung || !maTaiKhoan || !phanLoaiGiaoDich || !soTien || !ngayGiaoDich) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bắt buộc: maNguoiDung, maTaiKhoan, phanLoaiGiaoDich, soTien, ngayGiaoDich'
            });
        }

        if (!['Income', 'Expense', 'Transfer'].includes(phanLoaiGiaoDich)) {
            return res.status(400).json({ success: false, message: 'phanLoaiGiaoDich không hợp lệ' });
        }

        if (phanLoaiGiaoDich === 'Transfer' && !maTaiKhoanDich) {
            return res.status(400).json({ success: false, message: 'Chuyển tiền cần chỉ định ví đích' });
        }

        const maGiaoDich = uuidv4();
        const pool = await getPool();
        const result = await pool.request()
            .input('MaGiaoDich',       sql.VarChar(128),  maGiaoDich)
            .input('MaNguoiDung',      sql.VarChar(128),  maNguoiDung)
            .input('MaTaiKhoan',       sql.Int,           parseInt(maTaiKhoan))
            .input('MaTaiKhoanDich',   sql.Int,           maTaiKhoanDich ? parseInt(maTaiKhoanDich) : null)
            .input('MaDanhMuc',        sql.Int,           maDanhMuc ? parseInt(maDanhMuc) : null)
            .input('PhanLoaiGiaoDich', sql.VarChar(20),   phanLoaiGiaoDich)
            .input('SoTien',           sql.BigInt,        parseInt(soTien))
            .input('GhiChu',           sql.NVarChar(500), ghiChu || null)
            .input('NhanGD',           sql.NVarChar(200), nhanGD || null)
            .input('NgayGiaoDich',     sql.Date,          new Date(ngayGiaoDich))
            .input('LapLai',           sql.Bit,           lapLai ? 1 : 0)
            .input('ChuKyLapLai',      sql.VarChar(20),   chuKyLapLai || null)
            .execute('sp_TaoGiaoDich');

        // Kiểm tra ngân sách và tạo cảnh báo nếu cần
        await kiemTraNganSachCanhBao(maNguoiDung, ngayGiaoDich);

        res.status(201).json({
            success: true,
            data:    result.recordset[0],
            message: 'Tạo giao dịch thành công'
        });

    } catch (err) {
        console.error('Lỗi taoGiaoDich:', err);
        res.status(500).json({ success: false, message: 'Không thể tạo giao dịch. Vui lòng thử lại.' });
    }
};

/**
 * PUT /api/v1/transactions/:id
 * Cập nhật giao dịch
 */
const capNhatGiaoDich = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung, maTaiKhoan, maTaiKhoanDich, maDanhMuc, soTien, ghiChu, nhanGD, ngayGiaoDich, lapLai, chuKyLapLai } = req.body;

        if (!maNguoiDung || !soTien || !ngayGiaoDich) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaGiaoDich',       sql.VarChar(128),  id)
            .input('MaNguoiDung',      sql.VarChar(128),  maNguoiDung)
            .input('MaTaiKhoanMoi',    sql.Int,           maTaiKhoan ? parseInt(maTaiKhoan) : null)
            .input('MaTaiKhoanDichMoi',sql.Int,           maTaiKhoanDich ? parseInt(maTaiKhoanDich) : null)
            .input('MaDanhMuc',        sql.Int,           maDanhMuc ? parseInt(maDanhMuc) : null)
            .input('SoTienMoi',        sql.BigInt,        parseInt(soTien))
            .input('GhiChu',           sql.NVarChar(500), ghiChu || null)
            .input('NhanGD',           sql.NVarChar(200), nhanGD || null)
            .input('NgayGiaoDich',     sql.Date,          new Date(ngayGiaoDich))
            .input('LapLai',           sql.Bit,           lapLai !== undefined ? (lapLai ? 1 : 0) : null)
            .input('ChuKyLapLai',      sql.VarChar(20),   chuKyLapLai || null)
            .execute('sp_CapNhatGiaoDich');

        // Kiểm tra ngân sách và tạo cảnh báo nếu cần
        await kiemTraNganSachCanhBao(maNguoiDung, ngayGiaoDich);

        res.json({ success: true, message: 'Cập nhật giao dịch thành công' });

    } catch (err) {
        console.error('Lỗi capNhatGiaoDich:', err);
        res.status(500).json({ success: false, message: 'Không thể cập nhật giao dịch' });
    }
};

/**
 * DELETE /api/v1/transactions/:id
 * Xóa mềm giao dịch
 */
const xoaGiaoDich = async (req, res) => {
    try {
        const { id } = req.params;
        const { maNguoiDung } = req.body;

        if (!maNguoiDung) {
            return res.status(400).json({ success: false, message: 'Thiếu maNguoiDung' });
        }

        const pool = await getPool();
        await pool.request()
            .input('MaGiaoDich',  sql.VarChar(128), id)
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_XoaGiaoDich');

        res.json({ success: true, message: 'Xóa giao dịch thành công' });

    } catch (err) {
        console.error('Lỗi xoaGiaoDich:', err);
        res.status(500).json({ success: false, message: 'Không thể xóa giao dịch' });
    }
};

module.exports = { getDanhSachGiaoDich, taoGiaoDich, capNhatGiaoDich, xoaGiaoDich };
