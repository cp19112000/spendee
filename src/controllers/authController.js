// src/controllers/authController.js
const { sql, getPool } = require('../config/database');

const otpStore = new Map();
const DEFAULT_OTP = '123456';

function generateOTP() {
    return DEFAULT_OTP;
}

async function sendOTP(req, res) {
    try {
        const { phone, email } = req.body;

        if (!phone && !email) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập số điện thoại hoặc email' });
        }

        let user = null;
        const pool = await getPool();

        if (phone) {
            const result = await pool.request()
                .input('SoDienThoai', sql.VarChar(20), phone)
                .query('SELECT * FROM NguoiDung WHERE SoDienThoai = @SoDienThoai');
            user = result.recordset[0];
        }

        if (!user && email) {
            const result = await pool.request()
                .input('Email', sql.VarChar(128), email)
                .query('SELECT * FROM NguoiDung WHERE Email = @Email');
            user = result.recordset[0];
        }

        if (!user) {
            return res.status(401).json({ success: false, message: 'Tài khoản không tồn tại. Vui lòng kiểm tra lại.' });
        }

        const otp = generateOTP();
        const expiresAt = Date.now() + 5 * 60 * 1000;

        otpStore.set(user.MaNguoiDung, { otp, expiresAt, userInfo: user });

        console.log(`[OTP] ${otp} sent to ${phone || email} for user ${user.MaNguoiDung}`);

        res.json({
            success: true,
            message: 'Mã OTP đã được gửi đến số điện thoại/email của bạn',
            maNguoiDung: user.MaNguoiDung,
            debugOtp: otp
        });

    } catch (err) {
        console.error('Lỗi sendOTP:', err.message);
        res.status(500).json({ success: false, message: err.message || 'Không thể gửi mã OTP. Vui lòng thử lại.' });
    }
}

async function verifyOTP(req, res) {
    try {
        const { maNguoiDung, otp } = req.body;

        if (!maNguoiDung || !otp) {
            return res.status(400).json({ success: false, message: 'Thiếu mã OTP' });
        }

        const stored = otpStore.get(maNguoiDung);

        if (!stored) {
            return res.status(400).json({ success: false, message: 'Mã OTP không hợp lệ. Vui lòng gửi lại.' });
        }

        if (Date.now() > stored.expiresAt) {
            otpStore.delete(maNguoiDung);
            return res.status(400).json({ success: false, message: 'Mã OTP đã hết hạn. Vui lòng gửi lại.' });
        }

        if (stored.otp !== otp) {
            return res.status(400).json({ success: false, message: 'Mã OTP không đúng' });
        }

        otpStore.delete(maNguoiDung);

        const pool = await getPool();
        const result = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_LayThongTinUser');

        if (!result.recordset.length) {
            return res.status(401).json({ success: false, message: 'Tài khoản không tồn tại.' });
        }

        res.json({
            success: true,
            data: result.recordset[0],
            message: 'Đăng nhập thành công'
        });

    } catch (err) {
        console.error('Lỗi verifyOTP:', err.message);
        res.status(500).json({ success: false, message: err.message || 'Có lỗi xảy ra khi xác thực' });
    }
}

async function registerUser(req, res) {
    try {
        const { hoTen, email, soDienThoai } = req.body;

        if (!hoTen || !email) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ họ tên và email' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Email không hợp lệ' });
        }

        const pool = await getPool();

        const existingResult = await pool.request()
            .input('Email', sql.VarChar(128), email)
            .query('SELECT MaNguoiDung FROM NguoiDung WHERE Email = @Email');

        if (existingResult.recordset.length) {
            return res.status(409).json({ success: false, message: 'Email đã được đăng ký. Vui lòng đăng nhập hoặc sử dụng email khác.' });
        }

        let maNguoiDung = 'user-' + Date.now();

        if (soDienThoai) {
            const phoneCheck = await pool.request()
                .input('SoDienThoai', sql.VarChar(20), soDienThoai)
                .query('SELECT MaNguoiDung FROM NguoiDung WHERE SoDienThoai = @SoDienThoai');
            if (phoneCheck.recordset.length) {
                return res.status(409).json({ success: false, message: 'Số điện thoại đã được đăng ký.' });
            }
        }

        const insertQuery = `INSERT INTO NguoiDung (MaNguoiDung, HoTen, Email, SoDienThoai, LoaiTaiKhoan)
                            VALUES (@MaNguoiDung, @HoTen, @Email, @SoDienThoai, 'Free')`;

        const request = pool.request();
        request.input('MaNguoiDung', sql.VarChar(128), maNguoiDung);
        request.input('HoTen', sql.NVarChar(100), hoTen);
        request.input('Email', sql.VarChar(128), email);
        request.input('SoDienThoai', sql.VarChar(20), soDienThoai || null);
        await request.query(insertQuery);

        const userResult = await pool.request()
            .input('MaNguoiDung', sql.VarChar(128), maNguoiDung)
            .execute('sp_LayThongTinUser');

        const newUser = userResult.recordset[0];

        const otp = generateOTP();
        const expiresAt = Date.now() + 5 * 60 * 1000;
        otpStore.set(maNguoiDung, { otp, expiresAt, userInfo: newUser });

        console.log(`[Register] New user ${maNguoiDung} (${email}) created. OTP: ${otp}`);

        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công! Mã OTP đã được gửi.',
            maNguoiDung: maNguoiDung,
            debugOtp: otp
        });

    } catch (err) {
        console.error('Lỗi registerUser:', err.message);
        res.status(500).json({ success: false, message: err.message || 'Không thể đăng ký. Vui lòng thử lại.' });
    }
}

async function logout(req, res) {
    res.json({ success: true, message: 'Đã đăng xuất' });
}

module.exports = { sendOTP, verifyOTP, registerUser, logout };
