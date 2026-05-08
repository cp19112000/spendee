-- ============================================================
-- 99_RESET_ALL.SQL
-- Tính năng: Dọn dẹp sạch toàn bộ dữ liệu demo & reset trạng thái.
-- Hiệu ứng: Dữ liệu trở về trạng thái "Seed Data" ban đầu.
-- Hỗ trợ 2 users: user-001 (Premium), user-002 (Free)
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID1 VARCHAR(128) = 'user-001';
DECLARE @UserID2 VARCHAR(128) = 'user-002';

-- ============================================================
-- Reset cho user-001 (Premium)
-- ============================================================
-- 1. Xóa các giao dịch có nhãn DEMO hoặc AI-SCAN
DELETE FROM GiaoDich WHERE MaNguoiDung = @UserID1 AND (MaGiaoDich LIKE 'DEMO%' OR NhanGD = 'AI-SCAN');

-- 2. Xóa các ví (tài khoản) mới tạo ngoài Seed
DELETE FROM TaiKhoan WHERE MaNguoiDung = @UserID1 AND TenTaiKhoan = N'Heo đất tiết kiệm';

-- 3. Xóa các ngân sách mới tạo
DELETE FROM NganSach WHERE MaNguoiDung = @UserID1 AND TenNganSach = N'Ngân sách xem phim & du lịch';

-- 4. Xóa thông báo mới
DELETE FROM ThongBao WHERE MaNguoiDung = @UserID1 AND TieuDe = N'📢 Ưu đãi đặc biệt';

-- 5. Khôi phục thông báo về trạng thái Chưa đọc
UPDATE ThongBao SET DaDoc = 0 WHERE MaNguoiDung = @UserID1;

-- 6. Khôi phục số dư ví ban đầu
UPDATE TaiKhoan SET SoDu = 5000000  WHERE MaNguoiDung = @UserID1 AND TenTaiKhoan = N'Tiền mặt';
UPDATE TaiKhoan SET SoDu = 15000000 WHERE MaNguoiDung = @UserID1 AND TenTaiKhoan = N'Techcombank';
UPDATE TaiKhoan SET SoDu = 2000000  WHERE MaNguoiDung = @UserID1 AND TenTaiKhoan = N'Thẻ Visa';

-- ============================================================
-- Reset cho user-002 (Free)
-- ============================================================
-- 1. Xóa các giao dịch có nhãn DEMO hoặc AI-SCAN
DELETE FROM GiaoDich WHERE MaNguoiDung = @UserID2 AND (MaGiaoDich LIKE 'DEMO%' OR NhanGD = 'AI-SCAN');

-- 2. Xóa các ví mới tạo ngoài Seed
DELETE FROM TaiKhoan WHERE MaNguoiDung = @UserID2 AND TenTaiKhoan NOT IN (N'Tiền mặt', N'VPBank');

-- 3. Xóa ngân sách mới tạo
DELETE FROM NganSach WHERE MaNguoiDung = @UserID2;

-- 4. Xóa thông báo mới
DELETE FROM ThongBao WHERE MaNguoiDung = @UserID2 AND TieuDe NOT IN (N'Chào mừng đến với Spendee!', N'Mẹo sử dụng Spendee');

-- 5. Khôi phục thông báo về trạng thái Chưa đọc
UPDATE ThongBao SET DaDoc = 0 WHERE MaNguoiDung = @UserID2;

-- 6. Khôi phục số dư ví ban đầu
UPDATE TaiKhoan SET SoDu = 3000000 WHERE MaNguoiDung = @UserID2 AND TenTaiKhoan = N'Tiền mặt';
UPDATE TaiKhoan SET SoDu = 8000000 WHERE MaNguoiDung = @UserID2 AND TenTaiKhoan = N'VPBank';

PRINT N'✅ Đã dọn dẹp và reset toàn bộ dữ liệu Demo cho cả 2 users!';
PRINT N'   - user-001 (Premium): 0912345678 / an@example.com';
PRINT N'   - user-002 (Free):    0987654321 / binh@example.com';
GO
