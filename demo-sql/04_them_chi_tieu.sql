-- ============================================================
-- 04_THEM_CHI_TIEU.SQL
-- Tinh nang: Them 1 giao dich chi tieu (Expense)
-- Hieu ung: Tong Chi tieu tang, So du vi tuong ung giam.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';
DECLARE @ViTienMat INT = (
    SELECT TOP 1 MaTaiKhoan
    FROM TaiKhoan
    WHERE MaNguoiDung = @UserID
      AND TenTaiKhoan = N'Tiền mặt'
);
DECLARE @DanhMucAnUong INT = 1;
DECLARE @NgayGiaoDich DATE = CAST(GETDATE() AS DATE);

EXEC sp_TaoGiaoDich
    @MaGiaoDich = 'DEMO-EXPENSE-001',
    @MaNguoiDung = @UserID,
    @MaTaiKhoan = @ViTienMat,
    @MaDanhMuc = @DanhMucAnUong,
    @PhanLoaiGiaoDich = 'Expense',
    @SoTien = 55000,
    @GhiChu = N'Cafe chieu cung dong nghiep',
    @NgayGiaoDich = @NgayGiaoDich;

PRINT N'Da them chi tieu 55,000 VND. Hay kiem tra UI!';
GO
