-- ============================================================
-- 06_XOA_NGAN_SACH.SQL
-- Tính năng: Xóa bỏ một ngân sách hiện có
-- Hiệu ứng: Card ngân sách tương ứng biến mất khỏi UI.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';
DECLARE @MaNganSach INT;

-- Tìm một ngân sách của user này để xóa
SELECT TOP 1 @MaNganSach = MaNganSach 
FROM NganSach 
WHERE MaNguoiDung = @UserID AND DaXoa = 0 
ORDER BY NgayTao DESC;

IF @MaNganSach IS NOT NULL
BEGIN
    EXEC sp_XoaNganSach @MaNganSach = @MaNganSach, @MaNguoiDung = @UserID;
    PRINT N'✅ Đã xóa ngân sách ID: ' + CAST(@MaNganSach AS VARCHAR) + N' thành công!';
END
ELSE
BEGIN
    PRINT N'❌ Không tìm thấy ngân sách nào để xóa.';
END
GO
