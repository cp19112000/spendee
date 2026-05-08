-- ============================================================
-- 01_THEM_THU_NHAP.SQL
-- Tinh nang: Them 1 giao dich thu nhap (Income)
-- Hieu ung: Tong Thu nhap tang, So du vi tuong ung tang.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';
DECLARE @ViBank INT = (
    SELECT TOP 1 MaTaiKhoan
    FROM TaiKhoan
    WHERE MaNguoiDung = @UserID
      AND TenTaiKhoan = N'Techcombank'
);
DECLARE @DanhMucThuNhap INT = 41; -- Luong
DECLARE @NgayGiaoDich DATE = CAST(GETDATE() AS DATE);

EXEC sp_TaoGiaoDich
    @MaGiaoDich = 'DEMO-INCOME-001',
    @MaNguoiDung = @UserID,
    @MaTaiKhoan = @ViBank,
    @MaDanhMuc = @DanhMucThuNhap,
    @PhanLoaiGiaoDich = 'Income',
    @SoTien = 10000000,
    @GhiChu = N'Nhan luong thang qua chuyen khoan',
    @NgayGiaoDich = @NgayGiaoDich;

PRINT N'Da them thu nhap 10,000,000 VND. Hay kiem tra UI!';
GO
