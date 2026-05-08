-- ============================================================
-- 02_AI_SCAN_MOCK.SQL
-- Tinh nang: Gia lap ket qua quet tu Magic AI Scan
-- Hieu ung: Them 1 chi tieu moi voi nhan "AI Scanned".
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
DECLARE @DanhMucTapHoa INT = 12; -- Tap hoa
DECLARE @NgayGiaoDich DATE = CAST(GETDATE() AS DATE);

EXEC sp_TaoGiaoDich
    @MaGiaoDich = 'DEMO-AI-SCAN-001',
    @MaNguoiDung = @UserID,
    @MaTaiKhoan = @ViTienMat,
    @MaDanhMuc = @DanhMucTapHoa,
    @PhanLoaiGiaoDich = 'Expense',
    @SoTien = 150000,
    @GhiChu = N'[AI Scanned] Hoa don sieu thi Coopmart',
    @NhanGD = N'AI-SCAN',
    @NgayGiaoDich = @NgayGiaoDich;

PRINT N'Da gia lap du lieu quet AI thanh cong!';
GO
