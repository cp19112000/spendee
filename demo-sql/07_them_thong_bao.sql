-- ============================================================
-- 07_THEM_THONG_BAO.SQL
-- Tính năng: Gửi một thông báo hệ thống mới
-- Hiệu ứng: Badge số lượng thông báo tăng, mục mới hiện ở tab Hoạt động.
-- ============================================================
USE SpendeeDB;
GO

DECLARE @UserID VARCHAR(128) = 'user-001';

INSERT INTO ThongBao (MaNguoiDung, TieuDe, NoiDung, LoaiThongBao)
VALUES (@UserID, N'📢 Ưu đãi đặc biệt', N'Chào mừng bạn đến với Spendee Premium! Bạn có 1 mã giảm giá 50% cho tháng đầu tiên.', 'Promotion');

PRINT N'✅ Đã gửi thông báo mới thành công!';
GO
