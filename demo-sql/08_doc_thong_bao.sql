-- ============================================================
-- 08_DOC_THONG_BAO.SQL
-- Tính năng: Đánh dấu thông báo vừa thêm là "Đã đọc"
-- Hiệu ứng: Chấm đỏ thông báo biến mất, trạng thái UI cập nhật.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';
DECLARE @MaThongBao INT;

-- Tìm thông báo chưa đọc mới nhất
SELECT TOP 1 @MaThongBao = MaThongBao 
FROM ThongBao 
WHERE MaNguoiDung = @UserID AND DaDoc = 0 
ORDER BY NgayTao DESC;

IF @MaThongBao IS NOT NULL
BEGIN
    EXEC sp_DocThongBao @MaThongBao = @MaThongBao, @MaNguoiDung = @UserID;
    PRINT N'✅ Đã đánh dấu thông báo ID: ' + CAST(@MaThongBao AS VARCHAR) + N' là Đã đọc.';
END
ELSE
BEGIN
    PRINT N'❌ Không còn thông báo nào chưa đọc.';
END
GO
