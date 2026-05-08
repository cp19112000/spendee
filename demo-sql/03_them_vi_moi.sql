-- ============================================================
-- 03_THEM_VI_MOI.SQL
-- Tính năng: Tạo thêm một ví (tài khoản) mới
-- Hiệu ứng: Card ví mới xuất hiện trong danh sách Ví.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';

EXEC sp_TaoVi 
    @MaNguoiDung = @UserID,
    @TenTaiKhoan = N'Heo đất tiết kiệm',
    @LoaiTaiKhoan = N'Tài khoản tiết kiệm',
    @SoDuBanDau = 1000000,
    @BieuTuong = N'🐷',
    @MauSac = '#E84393';

PRINT N'✅ Đã tạo ví "Heo đất" thành công!';
GO
