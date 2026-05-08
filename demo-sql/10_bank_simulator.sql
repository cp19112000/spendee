-- ============================================================
-- 10_BANK_SIMULATOR.SQL
-- Tinh nang: Tu dong gia lap giao dich tu Ngan hang (Real-time Demo)
-- Cach dung: Chay script nay trong SSMS va de no chay ngam.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';
DECLARE @MaViNganHang INT;
DECLARE @MaDanhMuc INT;
DECLARE @SoTien BIGINT;
DECLARE @LoaiGD VARCHAR(20);
DECLARE @GhiChu NVARCHAR(200);
DECLARE @NgayGiaoDich DATE;
DECLARE @MaGiaoDich VARCHAR(128);

-- Tim vi ngan hang dau tien cua user de gia lap
SELECT TOP 1 @MaViNganHang = MaTaiKhoan
FROM TaiKhoan
WHERE MaNguoiDung = @UserID
  AND LaLienKet = 1
  AND DaXoa = 0;

IF @MaViNganHang IS NULL
BEGIN
    PRINT N'Khong tim thay vi ngan hang nao duoc lien ket. Vui long lien ket ngan hang tren UI truoc!';
    RETURN;
END

PRINT N'Dang khoi dong bo gia lap giao dich Real-time...';
PRINT N'Cu moi 30 giay se co 1 giao dich tu dong phat sinh.';
PRINT N'Nhan STOP trong SSMS de dung gia lap.';

WHILE 1 = 1
BEGIN
    -- 1. Random loai giao dich (70% chi, 30% thu)
    SET @LoaiGD = CASE WHEN RAND() > 0.3 THEN 'Expense' ELSE 'Income' END;

    -- 2. Random so tien (tu 50k den 2tr)
    SET @SoTien = (ABS(CHECKSUM(NEWID())) % 1950000) + 50000;

    -- 3. Random danh muc hop le theo loai giao dich
    SELECT TOP 1 @MaDanhMuc = MaDanhMuc
    FROM DanhMuc
    WHERE MaNguoiDung IS NULL
      AND LoaiDanhMuc = @LoaiGD
    ORDER BY NEWID();

    IF @MaDanhMuc IS NULL
    BEGIN
        PRINT N'Khong tim thay danh muc hop le cho loai giao dich: ' + @LoaiGD;
        RETURN;
    END

    SET @GhiChu = CASE @LoaiGD
                    WHEN 'Income' THEN N'[Bank-Sync] Mobile Banking: + ' + CAST(@SoTien AS NVARCHAR)
                    ELSE N'[Bank-Sync] Thanh toan POS tai cua hang: - ' + CAST(@SoTien AS NVARCHAR)
                  END;

    SET @NgayGiaoDich = CAST(GETDATE() AS DATE);
    SET @MaGiaoDich = 'BANK-'
        + CONVERT(VARCHAR(8), GETDATE(), 112)
        + '-'
        + REPLACE(CONVERT(VARCHAR(8), GETDATE(), 108), ':', '')
        + '-'
        + RIGHT(CONVERT(VARCHAR(36), NEWID()), 8);

    -- 4. Thuc thi them giao dich
    EXEC sp_TaoGiaoDich
        @MaGiaoDich = @MaGiaoDich,
        @MaNguoiDung = @UserID,
        @MaTaiKhoan = @MaViNganHang,
        @MaDanhMuc = @MaDanhMuc,
        @PhanLoaiGiaoDich = @LoaiGD,
        @SoTien = @SoTien,
        @GhiChu = @GhiChu,
        @NgayGiaoDich = @NgayGiaoDich;

    PRINT N'[' + CONVERT(NVARCHAR(30), GETDATE(), 120) + N'] Da sinh giao dich: '
        + @LoaiGD + N' ' + CAST(@SoTien AS NVARCHAR(20)) + N' VND';

    -- 5. Doi 30 giay
    WAITFOR DELAY '00:00:30';
END
GO
