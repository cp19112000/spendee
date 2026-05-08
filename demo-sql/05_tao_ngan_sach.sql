-- ============================================================
-- 05_TAO_NGAN_SACH.SQL
-- Tính năng: Thiết lập một hạn mức chi tiêu mới
-- Hiệu ứng: Card ngân sách mới xuất hiện trong tab Ngân sách.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';
DECLARE @DanhMucGiaiTri INT = 6;
DECLARE @ThangNam VARCHAR(7) = FORMAT(GETDATE(), 'yyyy-MM');

EXEC sp_TaoNganSach 
    @MaNguoiDung = @UserID,
    @TenNganSach = N'Ngân sách xem phim & du lịch',
    @MaDanhMuc = @DanhMucGiaiTri,
    @GioiHanChiTieu = 1500000,
    @ThangNam = @ThangNam;

PRINT N'✅ Đã tạo ngân sách "Giải trí" thành công!';
GO
