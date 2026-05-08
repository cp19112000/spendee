-- ============================================================
-- 01_SCHEMA.SQL - Tạo Database SpendeeDB và toàn bộ bảng
-- Chạy file này trước tiên trong SSMS
-- ============================================================

USE master;
GO

-- Xóa database cũ nếu tồn tại để làm sạch hoàn toàn (Đảm bảo việc chạy lại script không bị lỗi khóa ngoại)
IF DB_ID('SpendeeDB') IS NOT NULL
BEGIN
    ALTER DATABASE SpendeeDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SpendeeDB;
END
GO

CREATE DATABASE SpendeeDB;
GO

USE SpendeeDB;
GO

-- ============================================================
-- TABLE 1: NguoiDung (User)
-- ============================================================
CREATE TABLE NguoiDung (
    MaNguoiDung           VARCHAR(128)   NOT NULL,
    HoTen                 NVARCHAR(100)  NOT NULL,
    Email                 VARCHAR(255)   NOT NULL,
    SoDienThoai           VARCHAR(20)    NULL,
    MatKhauHash           VARCHAR(255)   NULL,
    LoaiTaiKhoan          VARCHAR(20)    NOT NULL DEFAULT 'Free',
    NgayHetHanPremium     DATETIME       NULL,
    OriginalTransactionId VARCHAR(255)   NULL,
    AnhDaiDien            VARCHAR(500)   NULL,
    NgayTao               DATETIME       NOT NULL DEFAULT GETDATE(),
    NgayCapNhat           DATETIME       NOT NULL DEFAULT GETDATE(),
    DaXoa                 BIT            NOT NULL DEFAULT 0,

    CONSTRAINT PK_NguoiDung      PRIMARY KEY (MaNguoiDung),
    CONSTRAINT UQ_NguoiDung_Email UNIQUE (Email),
    CONSTRAINT CK_NguoiDung_LoaiTaiKhoan CHECK (LoaiTaiKhoan IN ('Free', 'Premium'))
);
GO

-- ============================================================
-- TABLE 2: DanhMuc (Category)
-- ============================================================
CREATE TABLE DanhMuc (
    MaDanhMuc     INT IDENTITY(1,1) NOT NULL,
    MaNguoiDung   VARCHAR(128)      NULL,
    TenDanhMuc    NVARCHAR(100)     NOT NULL,
    LoaiDanhMuc   VARCHAR(20)       NOT NULL,
    BieuTuong     NVARCHAR(100)     NULL,
    MauSac        VARCHAR(20)       NULL,
    DaXoa         BIT               NOT NULL DEFAULT 0,
    NgayXoa       DATETIME          NULL,
    NgayTao       DATETIME          NOT NULL DEFAULT GETDATE(),
    NgayCapNhat   DATETIME          NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_DanhMuc      PRIMARY KEY (MaDanhMuc),
    CONSTRAINT FK_DanhMuc_User FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung) ON DELETE CASCADE,
    CONSTRAINT CK_DanhMuc_Loai CHECK (LoaiDanhMuc IN ('Income', 'Expense'))
);
GO

-- ============================================================
-- TABLE 3: TaiKhoan (Wallet)
-- ============================================================
CREATE TABLE TaiKhoan (
    MaTaiKhoan    INT IDENTITY(1,1) NOT NULL,
    MaNguoiDung   VARCHAR(128)      NOT NULL,
    TenTaiKhoan   NVARCHAR(100)     NOT NULL,
    LoaiTaiKhoan  NVARCHAR(50)      NOT NULL,
    SoDu          DECIMAL(18,2)            NOT NULL DEFAULT 0,
    LoaiTienTe    VARCHAR(10)       NOT NULL DEFAULT 'VND',
    BieuTuong     NVARCHAR(100)     NULL,
    MauSac        VARCHAR(20)       NULL,
    DaXoa         BIT               NOT NULL DEFAULT 0,
    NgayXoa       DATETIME          NULL,
    NgayTao       DATETIME          NOT NULL DEFAULT GETDATE(),
    NgayCapNhat   DATETIME          NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_TaiKhoan      PRIMARY KEY (MaTaiKhoan),
    CONSTRAINT FK_TaiKhoan_User FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung) ON DELETE CASCADE
);
GO

-- ============================================================
-- TABLE 4: NganSach (Budget)
-- ============================================================
CREATE TABLE NganSach (
    MaNganSach      INT IDENTITY(1,1) NOT NULL,
    MaNguoiDung     VARCHAR(128)      NOT NULL,
    TenNganSach     NVARCHAR(100)     NOT NULL,
    MaDanhMuc       INT               NOT NULL,
    GioiHanChiTieu  DECIMAL(18,2)            NOT NULL,
    ThangNam        VARCHAR(7)        NOT NULL,
    ChuKy           VARCHAR(20)       NOT NULL DEFAULT 'Monthly',
    NgayBatDau      DATE              NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    DaXoa           BIT               NOT NULL DEFAULT 0,
    NgayXoa         DATETIME          NULL,
    NgayTao         DATETIME          NOT NULL DEFAULT GETDATE(),
    NgayCapNhat     DATETIME          NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_NganSach       PRIMARY KEY (MaNganSach),
    CONSTRAINT FK_NganSach_User  FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung) ON DELETE CASCADE,
    CONSTRAINT FK_NganSach_DM    FOREIGN KEY (MaDanhMuc)   REFERENCES DanhMuc(MaDanhMuc),
    CONSTRAINT CK_NganSach_GioiHan CHECK (GioiHanChiTieu > 0)
);
GO

-- ============================================================
-- TABLE 5: GiaoDich (Transaction)
-- ============================================================
CREATE TABLE GiaoDich (
    MaGiaoDich          VARCHAR(128)    NOT NULL,
    MaNguoiDung         VARCHAR(128)    NOT NULL,
    MaTaiKhoan          INT             NOT NULL,
    MaTaiKhoanDich      INT             NULL,
    MaDanhMuc           INT             NULL,
    PhanLoaiGiaoDich    VARCHAR(20)     NOT NULL,
    SoTien              DECIMAL(18,2)          NOT NULL,
    GhiChu              NVARCHAR(500)   NULL,
    NhanGD              NVARCHAR(200)   NULL,
    AnhBienLai          VARCHAR(500)    NULL,
    NgayGiaoDich        DATE            NOT NULL,
    LapLai              BIT             NOT NULL DEFAULT 0,
    ChuKyLapLai         VARCHAR(20)     NULL,
    DaXoa               BIT             NOT NULL DEFAULT 0,
    NgayXoa             DATETIME        NULL,
    NgayTaoDB           DATETIME        NOT NULL DEFAULT GETDATE(),
    NgayCapNhat         DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_GiaoDich        PRIMARY KEY (MaGiaoDich),
    CONSTRAINT FK_GiaoDich_User   FOREIGN KEY (MaNguoiDung)    REFERENCES NguoiDung(MaNguoiDung),
    CONSTRAINT FK_GiaoDich_Vi     FOREIGN KEY (MaTaiKhoan)     REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_GiaoDich_ViDich FOREIGN KEY (MaTaiKhoanDich) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_GiaoDich_DM     FOREIGN KEY (MaDanhMuc)      REFERENCES DanhMuc(MaDanhMuc),
    CONSTRAINT CK_GiaoDich_SoTien  CHECK (SoTien > 0),
    CONSTRAINT CK_GiaoDich_PhanLoai CHECK (PhanLoaiGiaoDich IN ('Income', 'Expense', 'Transfer'))
);
GO

-- ============================================================
-- TABLE 6: ThongBao (Notifications)
-- ============================================================
CREATE TABLE ThongBao (
    MaThongBao    INT IDENTITY(1,1) NOT NULL,
    MaNguoiDung   VARCHAR(128)      NOT NULL,
    TieuDe        NVARCHAR(200)     NOT NULL,
    NoiDung       NVARCHAR(500)     NOT NULL,
    LoaiThongBao  VARCHAR(50)       NOT NULL,
    DaDoc         BIT               NOT NULL DEFAULT 0,
    NgayTao       DATETIME          NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_ThongBao      PRIMARY KEY (MaThongBao),
    CONSTRAINT FK_ThongBao_User FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung) ON DELETE CASCADE
);
GO

-- ============================================================
-- INDEXES để tối ưu hiệu năng truy vấn
-- ============================================================
CREATE INDEX IX_GiaoDich_User_Ngay      ON GiaoDich (MaNguoiDung, DaXoa, NgayGiaoDich);
CREATE INDEX IX_GiaoDich_TaiKhoan       ON GiaoDich (MaTaiKhoan, DaXoa);
CREATE INDEX IX_GiaoDich_DanhMuc        ON GiaoDich (MaDanhMuc, DaXoa);
CREATE INDEX IX_NganSach_User_Thang     ON NganSach  (MaNguoiDung, ThangNam, DaXoa);
CREATE INDEX IX_TaiKhoan_User           ON TaiKhoan  (MaNguoiDung, DaXoa);
GO

PRINT N'✅ Schema SpendeeDB đã được tạo thành công!';
GO

-- ============================================================
-- 02_SEED_DATA.SQL - Dữ liệu mẫu cho SpendeeDB
-- Chạy sau 01_schema.sql
-- ============================================================
USE SpendeeDB;
GO

-- ============================================================
-- 1. Tạo User mẫu (2 users để test)
--   Premium: 0912345678 / an@example.com → user-001
--   Free:    0987654321 / binh@example.com → user-002
-- ============================================================
INSERT INTO NguoiDung (MaNguoiDung, HoTen, Email, SoDienThoai, LoaiTaiKhoan)
VALUES
    ('user-001', N'Nguyễn Văn An', 'an@example.com', '0912345678', 'Premium'),
    ('user-002', N'Trần Thị Bình', 'binh@example.com', '0987654321', 'Free');
GO

-- ============================================================
-- 2. Danh mục hệ thống (System Default - MaNguoiDung = NULL)
-- ============================================================
INSERT INTO DanhMuc (MaNguoiDung, TenDanhMuc, LoaiDanhMuc, BieuTuong, MauSac)
VALUES
    -- Chi tiêu (Expense)
    (NULL, N'Ăn uống',              'Expense', N'🍜', '#FF6B6B'),
    (NULL, N'Mua sắm',              'Expense', N'🛍️', '#FF9F43'),
    (NULL, N'Di chuyển',            'Expense', N'🚗', '#4ECDC4'),
    (NULL, N'Nhà cửa',              'Expense', N'🏠', '#45B7D1'),
    (NULL, N'Hóa đơn & Phí',        'Expense', N'📄', '#96CEB4'),
    (NULL, N'Giải trí',             'Expense', N'🎬', '#FFEAA7'),
    (NULL, N'Xe cộ',                'Expense', N'⛽', '#DDA0DD'),
    (NULL, N'Du lịch',              'Expense', N'✈️', '#98D8C8'),
    (NULL, N'Gia đình & Cá nhân',   'Expense', N'👨‍👩‍👧', '#F7DC6F'),
    (NULL, N'Sức khỏe',             'Expense', N'💊', '#82E0AA'),
    (NULL, N'Giáo dục',             'Expense', N'📚', '#85C1E9'),
    (NULL, N'Tạp hóa',              'Expense', N'🛒', '#F0B27A'),
    (NULL, N'Quà tặng',             'Expense', N'🎁', '#F1948A'),
    (NULL, N'Thể thao & Sở thích',  'Expense', N'⚽', '#7DCEA0'),
    (NULL, N'Làm đẹp',              'Expense', N'💄', '#C39BD3'),
    (NULL, N'Công việc',            'Expense', N'💼', '#5DADE2'),
    (NULL, N'Khác',                 'Expense', N'💰', '#AAB7B8'),
    -- Thu nhập (Income)
    (NULL, N'Lương',                'Income',  N'💵', '#27AE60'),
    (NULL, N'Thưởng',               'Income',  N'🎉', '#F39C12'),
    (NULL, N'Đầu tư',               'Income',  N'📈', '#2980B9'),
    (NULL, N'Kinh doanh',           'Income',  N'🏢', '#8E44AD'),
    (NULL, N'Thu nhập khác',        'Income',  N'💲', '#16A085');
GO

-- ============================================================
-- 3. Tài khoản / Ví mẫu cho user-001
-- ============================================================
INSERT INTO TaiKhoan (MaNguoiDung, TenTaiKhoan, LoaiTaiKhoan, SoDu, BieuTuong, MauSac)
VALUES
    ('user-001', N'Tiền mặt',     N'Tien mat',     5000000,  N'💵', '#27AE60'),
    ('user-001', N'Techcombank',  N'The ATM',      15000000, N'🏦', '#1ABC9C'),
    ('user-001', N'Thẻ Visa',     N'The tin dung',  2000000, N'💳', '#E74C3C');
GO

-- ============================================================
-- 4. Tạo ví cho user-002 và sinh dữ liệu test 2 năm
-- ============================================================
INSERT INTO TaiKhoan (MaNguoiDung, TenTaiKhoan, LoaiTaiKhoan, SoDu, BieuTuong, MauSac)
VALUES
    ('user-002', N'Tiền mặt', N'Tien mat', 3000000, N'💵', '#27AE60'),
    ('user-002', N'VPBank', N'The ATM', 8000000, N'🏦', '#3498DB');
GO

-- Lấy ID các ví
DECLARE @U1TM INT, @U1Bank INT, @U1Visa INT, @U2TM INT, @U2Bank INT;
SELECT @U1TM    = MaTaiKhoan FROM TaiKhoan WHERE MaNguoiDung = 'user-001' AND TenTaiKhoan = N'Tiền mặt';
SELECT @U1Bank  = MaTaiKhoan FROM TaiKhoan WHERE MaNguoiDung = 'user-001' AND TenTaiKhoan = N'Techcombank';
SELECT @U1Visa  = MaTaiKhoan FROM TaiKhoan WHERE MaNguoiDung = 'user-001' AND TenTaiKhoan = N'Thẻ Visa';
SELECT @U2TM    = MaTaiKhoan FROM TaiKhoan WHERE MaNguoiDung = 'user-002' AND TenTaiKhoan = N'Tiền mặt';
SELECT @U2Bank  = MaTaiKhoan FROM TaiKhoan WHERE MaNguoiDung = 'user-002' AND TenTaiKhoan = N'VPBank';

-- ============================================================
-- 5. Sinh giao dịch 24 tháng cho cả 2 users
-- Mỗi tháng: ~15 giao dịch/user với đầy đủ danh mục
-- ============================================================
DECLARE @i INT = 0, @m DATE, @ms VARCHAR(7), @d INT, @r INT, @rd INT;

WHILE @i < 24
BEGIN
    SET @m  = DATEADD(month, -@i, CAST(GETDATE() AS DATE));
    SET @ms = FORMAT(@m, 'yyyy-MM');
    SET @d  = DATEPART(day, DATEADD(day, -1, DATEADD(month, 1, @m)));
    SET @r  = ABS(CHECKSUM(NEWID()));

    -- ===== USER-001 (Nguyễn Văn An - Premium) =====

    -- Lương (ngày 1-3)
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 18, 'Income', 15000000, N'Lương tháng ' + @ms, DATEADD(day, 1 + @r % 3, @m));
    -- Thưởng mỗi 3 tháng
    IF @i % 3 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 19, 'Income', 2000000 + ABS(CHECKSUM(NEWID())) % 3000001, N'Thưởng cuối quý', DATEADD(day, 18 + ABS(CHECKSUM(NEWID())) % 5, @m));
    -- Freelance mỗi 2 tháng
    IF @i % 2 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 22, 'Income', 1500000 + ABS(CHECKSUM(NEWID())) % 2000001, N'Thu nhập freelance', DATEADD(day, 12 + ABS(CHECKSUM(NEWID())) % 5, @m));
    -- Đầu tư mỗi 4 tháng
    IF @i % 4 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 20, 'Income', 500000 + ABS(CHECKSUM(NEWID())) % 1000001, N'Lợi nhuận đầu tư', DATEADD(day, 20 + ABS(CHECKSUM(NEWID())) % 5, @m));

    -- Tiền thuê nhà (ngày 4-6)
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 4, 'Expense', 3000000 + ABS(CHECKSUM(NEWID())) % 500001, N'Tiền thuê nhà', DATEADD(day, 4 + ABS(CHECKSUM(NEWID())) % 3, @m));
    -- Hóa đơn điện nước (ngày 10-15)
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 5, 'Expense', 450000 + ABS(CHECKSUM(NEWID())) % 350001, N'Hóa đơn điện nước', DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 6, @m));
    -- Internet (ngày 15-20)
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 5, 'Expense', 199000 + ABS(CHECKSUM(NEWID())) % 50000, N'Cước internet', DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 5, @m));

    -- Ăn uống (3-4 giao dịch/tháng)
    SET @rd = 2 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 23 ELSE @d - 3 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 1, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 150001, 
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Phở bò sáng'),(N'Cơm trưa văn phòng'),(N'Bún bò Huế'),(N'Ăn tối nhà hàng'),(N'Cà phê sáng'),(N'Trà sữa chiều'),(N'Lẩu cuối tuần'),(N'Bánh mì ốp la')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));
    SET @rd = 5 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 20 ELSE @d - 5 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 1, 'Expense', 80000 + ABS(CHECKSUM(NEWID())) % 200001, 
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Ăn trưa với đồng nghiệp'),(N'Bún đậu mắm tôm'),(N'Pizza Hut'),(N'Sushi'),(N'Buffet'),(N'Gỏi cuốn'),(N'Mì Quảng'),(N'Chè + bánh ngọt')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));
    SET @rd = 10 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 15 ELSE @d - 10 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 1, 'Expense', 40000 + ABS(CHECKSUM(NEWID())) % 100001, 
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Đồ ăn sáng'),(N'Ăn vặt'),(N'Nước ngọt'),(N'Bánh tráng trộn'),(N'Cơm tấm'),(N'Hủ tiếu'),(N'Bánh canh'),(N'Cháo')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));

    -- Di chuyển (2 giao dịch/tháng)
    SET @rd = 3 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 27 THEN 24 ELSE @d - 3 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 3, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 100001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Đổ xăng'),(N'Grab đi làm'),(N'Xe bus tháng'),(N'Xe ôm')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));
    SET @rd = 12 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 27 THEN 15 ELSE @d - 12 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 3, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 100001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Gửi xe tháng'),(N'Bảo dưỡng xe'),(N'Rửa xe'),(N'Taxi')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));

    -- Mua sắm (1-2 giao dịch/tháng)
    IF @i % 3 != 1
    BEGIN
        SET @rd = 5 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 20 ELSE @d - 5 END);
        INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 2, 'Expense', 100000 + ABS(CHECKSUM(NEWID())) % 900001,
            (SELECT TOP 1 CHOICE FROM (VALUES (N'Mua quần áo'),(N'Mua giày'),(N'Sắm đồ dùng'),(N'Mỹ phẩm'),(N'Phụ kiện'),(N'Siêu thị')) AS t(CHOICE) ORDER BY NEWID()),
            DATEADD(day, @rd, @m));
    END

    -- Giải trí (1 giao dịch/tháng)
    SET @rd = 8 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 17 ELSE @d - 8 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 6, 'Expense', 100000 + ABS(CHECKSUM(NEWID())) % 300001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Xem phim'),(N'Karaoke'),(N'Ăn nhậu'),(N'Streaming'),(N'Công viên'),(N'Game online')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));

    -- Sức khỏe (mỗi 3 tháng)
    IF @i % 3 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 10, 'Expense', 150000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Khám sức khỏe'),(N'Mua thuốc'),(N'Khám răng'),(N'Khám mắt'),(N'Vitamin')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Giáo dục (mỗi 2 tháng)
    IF @i % 2 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 11, 'Expense', 300000 + ABS(CHECKSUM(NEWID())) % 700001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Học phí'),(N'Khóa học online'),(N'Mua sách'),(N'Học thêm')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Tạp hóa (mỗi tháng)
    SET @rd = 7 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 18 ELSE @d - 7 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 12, 'Expense', 100000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Siêu thị'),(N'Chợ'),(N'Đồ khô'),(N'Rau củ quả'),(N'Thực phẩm')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));

    -- Làm đẹp (mỗi 2 tháng)
    IF @i % 2 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 15, 'Expense', 150000 + ABS(CHECKSUM(NEWID())) % 150001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Cắt tóc'),(N'Làm móng'),(N'Chăm sóc da'),(N'Spa')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Thể thao (mỗi 2 tháng)
    IF @i % 2 = 1 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 14, 'Expense', 200000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Phí tập gym'),(N'Bơi lội'),(N'Cầu lông'),(N'Đồ thể thao')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 12 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Quà tặng (mỗi 4 tháng)
    IF @i % 4 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 13, 'Expense', 200000 + ABS(CHECKSUM(NEWID())) % 400001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Quà sinh nhật'),(N'Quà Giáng sinh'),(N'Quà tặng bạn'),(N'Hoa tặng')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 20 + ABS(CHECKSUM(NEWID())) % 8, @m));

    -- Xe cộ (mỗi 6 tháng)
    IF @i % 6 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 7, 'Expense', 500000 + ABS(CHECKSUM(NEWID())) % 1000001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Đăng kiểm xe'),(N'Bảo hiểm xe'),(N'Sửa xe'),(N'Thay lốp')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Du lịch (mỗi 6 tháng)
    IF @i % 6 = 3 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1Bank, 8, 'Expense', 1000000 + ABS(CHECKSUM(NEWID())) % 2000001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Vé máy bay'),(N'Khách sạn'),(N'Vé tham quan'),(N'Ăn uống du lịch')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Gia đình (mỗi 3 tháng)
    IF @i % 3 = 2 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 9, 'Expense', 200000 + ABS(CHECKSUM(NEWID())) % 300001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Quà cho mẹ'),(N'Đi chợ gia đình'),(N'Đồ dùng gia đình')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 8 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Công việc (mỗi 4 tháng)
    IF @i % 4 = 2 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-001', @U1TM, 16, 'Expense', 100000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Đồ văn phòng'),(N'In ấn tài liệu'),(N'Công tác phí')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- ===== USER-002 (Trần Thị Bình - Free) =====

    -- Lương (ngày 1-3)
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2Bank, 18, 'Income', 8000000, N'Lương tháng ' + @ms, DATEADD(day, 1 + ABS(CHECKSUM(NEWID())) % 3, @m));
    -- Thưởng mỗi 4 tháng
    IF @i % 4 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2Bank, 19, 'Income', 1000000 + ABS(CHECKSUM(NEWID())) % 1000001, N'Thưởng dự án', DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 5, @m));
    -- Thu nhập khác mỗi 3 tháng
    IF @i % 3 = 1 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2Bank, 22, 'Income', 500000 + ABS(CHECKSUM(NEWID())) % 500001, N'Nhận tiền gia đình', DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 5, @m));

    -- Ăn uống (3 giao dịch/tháng)
    SET @rd = 2 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 27 THEN 25 ELSE @d - 2 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 1, 'Expense', 30000 + ABS(CHECKSUM(NEWID())) % 100001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Cà phê sáng'),(N'Ăn sáng'),(N'Cơm văn phòng'),(N'Bún bò'),(N'Bánh mì'),(N'Phở')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));
    SET @rd = 5 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 20 ELSE @d - 5 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 1, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 150001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Ăn tối'),(N'Trà sữa'),(N'Ăn vặt'),(N'Đồ ăn nhanh'),(N'Chè')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));
    IF @i % 2 = 0
    BEGIN
        SET @rd = 10 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 15 ELSE @d - 10 END);
        INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 1, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 100001,
            (SELECT TOP 1 CHOICE FROM (VALUES (N'Ăn trưa'),(N'Bún đậu'),(N'Mì tôm'),(N'Bánh tráng')) AS t(CHOICE) ORDER BY NEWID()),
            DATEADD(day, @rd, @m));
    END

    -- Di chuyển (2 giao dịch/tháng)
    SET @rd = 3 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 27 THEN 24 ELSE @d - 3 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 3, 'Expense', 30000 + ABS(CHECKSUM(NEWID())) % 120001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Xe bus'),(N'Grab'),(N'Xe ôm'),(N'Đổ xăng')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));
    SET @rd = 12 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 27 THEN 15 ELSE @d - 12 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 3, 'Expense', 30000 + ABS(CHECKSUM(NEWID())) % 100001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Xe bus tháng'),(N'Gửi xe'),(N'Đi lại')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));

    -- Hóa đơn (1-2/tháng)
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2Bank, 5, 'Expense', 300000 + ABS(CHECKSUM(NEWID())) % 300001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Tiền điện'),(N'Tiền nước'),(N'Tiền nhà'),(N'Internet')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Tạp hóa (mỗi tháng)
    SET @rd = 5 + ABS(CHECKSUM(NEWID())) % (CASE WHEN @d > 25 THEN 20 ELSE @d - 5 END);
    INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 12, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Siêu thị'),(N'Chợ'),(N'Đồ dùng'),(N'Thực phẩm')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, @rd, @m));

    -- Giải trí (mỗi 2 tháng)
    IF @i % 2 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 6, 'Expense', 80000 + ABS(CHECKSUM(NEWID())) % 150001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Xem phim'),(N'Ăn nhậu'),(N'Streaming'),(N'Karaoke')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 12 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Sức khỏe (mỗi 3 tháng)
    IF @i % 3 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 10, 'Expense', 100000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Khám bệnh'),(N'Mua thuốc'),(N'Khám răng')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 12 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Mua sắm (mỗi 2 tháng)
    IF @i % 2 = 1 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 2, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Mua sắm'),(N'Quần áo'),(N'Đồ dùng'),(N'Mỹ phẩm')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 10 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Giáo dục (mỗi 4 tháng)
    IF @i % 4 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2Bank, 11, 'Expense', 200000 + ABS(CHECKSUM(NEWID())) % 300001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Mua sách'),(N'Học phí'),(N'Khóa học')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Làm đẹp (mỗi 3 tháng)
    IF @i % 3 = 2 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 15, 'Expense', 50000 + ABS(CHECKSUM(NEWID())) % 150001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Cắt tóc'),(N'Làm móng'),(N'Mỹ phẩm')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 15 + ABS(CHECKSUM(NEWID())) % 10, @m));

    -- Quà tặng (mỗi 6 tháng)
    IF @i % 6 = 0 INSERT INTO GiaoDich (MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NgayGiaoDich) VALUES (NEWID(), 'user-002', @U2TM, 13, 'Expense', 100000 + ABS(CHECKSUM(NEWID())) % 200001,
        (SELECT TOP 1 CHOICE FROM (VALUES (N'Quà tặng'),(N'Quà sinh nhật'),(N'Hoa')) AS t(CHOICE) ORDER BY NEWID()),
        DATEADD(day, 20 + ABS(CHECKSUM(NEWID())) % 8, @m));

    SET @i = @i + 1;
END;

-- ============================================================
-- 6. Ngân sách 6 tháng gần nhất (để budget module có dữ liệu)
-- ============================================================
SET @i = 0;
WHILE @i < 6
BEGIN
    SET @m  = DATEADD(month, -@i, CAST(GETDATE() AS DATE));
    SET @ms = FORMAT(@m, 'yyyy-MM');

    -- user-001
    INSERT INTO NganSach VALUES ('user-001', N'Chi phí ăn uống', 1,  5000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-001', N'Ngân sách mua sắm', 2,  3000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-001', N'Chi phí di chuyển', 3,  2000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-001', N'Hóa đơn tiện ích', 5,  2000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-001', N'Giải trí', 6,  1500000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-001', N'Giáo dục', 11, 2000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());

    -- user-002
    INSERT INTO NganSach VALUES ('user-002', N'Ăn uống hàng ngày', 1,  2000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-002', N'Di chuyển đi làm', 3,  1000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-002', N'Hóa đơn sinh hoạt', 5,  1500000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-002', N'Giải trí & Mua sắm', 6,  1000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());
    INSERT INTO NganSach VALUES ('user-002', N'Sức khỏe', 10, 1000000, @ms, 'Monthly', @m, 0, NULL, GETDATE(), GETDATE());

    SET @i = @i + 1;
END;

-- ============================================================
-- 7. Thông báo mẫu
-- ============================================================
INSERT INTO ThongBao (MaNguoiDung, TieuDe, NoiDung, LoaiThongBao)
VALUES
    ('user-001', N'Cảnh báo ngân sách', N'Ngân sách "Ngân sách mua sắm" tháng này đã vượt hạn mức!', 'BudgetAlert'),
    ('user-001', N'Cảnh báo ngân sách', N'Ngân sách "Giải trí" đã đạt gần 80% hạn mức tháng.', 'BudgetAlert'),
    ('user-001', N'Nhắc nhở nhập liệu', N'Bạn chưa nhập giao dịch hôm nay. Đừng quên theo dõi chi tiêu!', 'Reminder'),
    ('user-001', N'Thống kê tháng trước', N'Tháng trước bạn đã chi tiêu 12,500,000 VND.', 'System'),
    ('user-001', N'Chúc mừng', N'Bạn đã tiết kiệm được 15% so với tháng trước!', 'System'),
    ('user-002', N'Cảnh báo ngân sách', N'Ngân sách "Giải trí & Mua sắm" đã đạt 73% hạn mức.', 'BudgetAlert'),
    ('user-002', N'Chào mừng đến với Spendee!', N'Hãy tạo giao dịch đầu tiên để bắt đầu theo dõi chi tiêu.', 'System'),
    ('user-002', N'Mẹo sử dụng Spendee', N'Tạo ngân sách để kiểm soát chi tiêu hiệu quả hơn.', 'Reminder'),
    ('user-002', N'Thống kê tháng trước', N'Tháng trước bạn đã chi tiêu 5,800,000 VND.', 'System');

PRINT N'✅ Seed data 2 năm đã được insert thành công!';
GO

-- ============================================================
-- 03_PROCEDURES.SQL - Toàn bộ Stored Procedures
-- Chạy sau 01_schema.sql và 02_seed_data.sql
-- ============================================================
USE SpendeeDB;
GO

-- ============================================================
-- SP 1: Lấy danh sách giao dịch theo tháng (Timeline)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayDanhSachGiaoDich
    @MaNguoiDung VARCHAR(128),
    @ThangNam    VARCHAR(7) = NULL,
    @TuNgay      DATE       = NULL,
    @DenNgay     DATE       = NULL,
    @MaTaiKhoan  INT        = NULL,
    @SoTrang     INT        = 1,
    @SoLuong     INT        = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@SoTrang - 1) * @SoLuong;

    SELECT
        gd.MaGiaoDich,
        gd.PhanLoaiGiaoDich,
        gd.SoTien,
        gd.GhiChu,
        gd.NhanGD,
        gd.AnhBienLai,
        gd.NgayGiaoDich,
        gd.LapLai,
        gd.ChuKyLapLai,
        gd.MaDanhMuc,
        gd.MaTaiKhoan,
        gd.MaTaiKhoanDich,
        dm.TenDanhMuc,
        dm.BieuTuong AS BieuTuongDM,
        dm.MauSac    AS MauSacDM,
        tk.TenTaiKhoan,
        tkd.TenTaiKhoan AS TenTaiKhoanDich
    FROM GiaoDich gd
    LEFT JOIN DanhMuc  dm  ON gd.MaDanhMuc      = dm.MaDanhMuc
    LEFT JOIN TaiKhoan tk  ON gd.MaTaiKhoan     = tk.MaTaiKhoan
    LEFT JOIN TaiKhoan tkd ON gd.MaTaiKhoanDich = tkd.MaTaiKhoan
    WHERE gd.MaNguoiDung = @MaNguoiDung
      AND gd.DaXoa = 0
      AND (
          (@TuNgay IS NOT NULL AND @DenNgay IS NOT NULL AND gd.NgayGiaoDich >= @TuNgay AND gd.NgayGiaoDich <= @DenNgay)
          OR
          (@TuNgay IS NULL AND @DenNgay IS NULL AND (@ThangNam IS NULL OR FORMAT(gd.NgayGiaoDich, 'yyyy-MM') = @ThangNam))
      )
      AND (@MaTaiKhoan IS NULL OR gd.MaTaiKhoan = @MaTaiKhoan)
    ORDER BY gd.NgayGiaoDich DESC, gd.NgayTaoDB DESC
    OFFSET @Offset ROWS FETCH NEXT @SoLuong ROWS ONLY;
END;
GO

-- ============================================================
-- SP 2: Tạo giao dịch mới (Income / Expense / Transfer)
-- ACID Transaction: Insert + Update SoDu trong 1 transaction
-- ============================================================
CREATE OR ALTER PROCEDURE sp_TaoGiaoDich
    @MaGiaoDich          VARCHAR(128),
    @MaNguoiDung         VARCHAR(128),
    @MaTaiKhoan          INT,
    @MaTaiKhoanDich      INT           = NULL,
    @MaDanhMuc           INT           = NULL,
    @PhanLoaiGiaoDich    VARCHAR(20),
    @SoTien              DECIMAL(18,2),
    @GhiChu              NVARCHAR(500) = NULL,
    @NhanGD              NVARCHAR(200) = NULL,
    @NgayGiaoDich        DATE,
    @LapLai              BIT           = 0,
    @ChuKyLapLai         VARCHAR(20)   = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @SoTien <= 0
    BEGIN
        RAISERROR(N'Số tiền phải lớn hơn 0.', 16, 1); RETURN;
    END

    IF @PhanLoaiGiaoDich = 'Transfer' AND @MaTaiKhoanDich IS NULL
    BEGIN
        RAISERROR(N'Chuyển tiền cần chỉ định ví đích.', 16, 1); RETURN;
    END

    IF @PhanLoaiGiaoDich = 'Transfer' AND @MaTaiKhoan = @MaTaiKhoanDich
    BEGIN
        RAISERROR(N'Ví nguồn và ví đích không được giống nhau.', 16, 1); RETURN;
    END

    BEGIN TRY
        BEGIN TRANSACTION;

        INSERT INTO GiaoDich (
            MaGiaoDich, MaNguoiDung, MaTaiKhoan, MaTaiKhoanDich,
            MaDanhMuc, PhanLoaiGiaoDich, SoTien, GhiChu, NhanGD,
            NgayGiaoDich, LapLai, ChuKyLapLai
        )
        VALUES (
            @MaGiaoDich, @MaNguoiDung, @MaTaiKhoan, @MaTaiKhoanDich,
            @MaDanhMuc, @PhanLoaiGiaoDich, @SoTien, @GhiChu, @NhanGD,
            @NgayGiaoDich, @LapLai, @ChuKyLapLai
        );

        IF @PhanLoaiGiaoDich = 'Income'
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTien, NgayCapNhat = GETDATE()
            WHERE MaTaiKhoan = @MaTaiKhoan;

        ELSE IF @PhanLoaiGiaoDich = 'Expense'
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTien, NgayCapNhat = GETDATE()
            WHERE MaTaiKhoan = @MaTaiKhoan;

        ELSE IF @PhanLoaiGiaoDich = 'Transfer'
        BEGIN
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTien, NgayCapNhat = GETDATE()
            WHERE MaTaiKhoan = @MaTaiKhoan;
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTien, NgayCapNhat = GETDATE()
            WHERE MaTaiKhoan = @MaTaiKhoanDich;
        END

        COMMIT TRANSACTION;

        SELECT gd.*, dm.TenDanhMuc, tk.TenTaiKhoan
        FROM GiaoDich gd
        LEFT JOIN DanhMuc  dm ON gd.MaDanhMuc  = dm.MaDanhMuc
        LEFT JOIN TaiKhoan tk ON gd.MaTaiKhoan = tk.MaTaiKhoan
        WHERE gd.MaGiaoDich = @MaGiaoDich;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- ============================================================
-- SP 3: Cập nhật giao dịch (hỗ trợ đổi ví)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_CapNhatGiaoDich
    @MaGiaoDich       VARCHAR(128),
    @MaNguoiDung      VARCHAR(128),
    @MaDanhMuc        INT           = NULL,
    @SoTienMoi        DECIMAL(18,2),
    @GhiChu           NVARCHAR(500) = NULL,
    @NhanGD           NVARCHAR(200) = NULL,
    @NgayGiaoDich     DATE,
    @MaTaiKhoanMoi    INT           = NULL,
    @MaTaiKhoanDichMoi INT          = NULL,
    @LapLai           BIT           = NULL,
    @ChuKyLapLai      VARCHAR(20)   = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @SoTienCu DECIMAL(18,2);
    DECLARE @MaTaiKhoan INT;
    DECLARE @MaTaiKhoanDich INT;
    DECLARE @PhanLoai VARCHAR(20);

    SELECT @SoTienCu = SoTien, @MaTaiKhoan = MaTaiKhoan,
           @MaTaiKhoanDich = MaTaiKhoanDich, @PhanLoai = PhanLoaiGiaoDich
    FROM GiaoDich
    WHERE MaGiaoDich = @MaGiaoDich AND MaNguoiDung = @MaNguoiDung AND DaXoa = 0;

    IF @SoTienCu IS NULL
    BEGIN
        RAISERROR(N'Giao dịch không tồn tại.', 16, 1); RETURN;
    END

    DECLARE @MaTKNguon INT = COALESCE(@MaTaiKhoanMoi, @MaTaiKhoan);
    DECLARE @MaTKDich  INT = COALESCE(@MaTaiKhoanDichMoi, @MaTaiKhoanDich);

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Hoàn ngược số tiền cũ
        IF @PhanLoai = 'Income'
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTienCu WHERE MaTaiKhoan = @MaTaiKhoan;
        ELSE IF @PhanLoai = 'Expense'
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTienCu WHERE MaTaiKhoan = @MaTaiKhoan;
        ELSE IF @PhanLoai = 'Transfer'
        BEGIN
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTienCu WHERE MaTaiKhoan = @MaTaiKhoan;
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTienCu WHERE MaTaiKhoan = @MaTaiKhoanDich;
        END

        -- Cập nhật giao dịch (bao gồm đổi ví nếu có)
        UPDATE GiaoDich
        SET MaDanhMuc    = @MaDanhMuc,
            SoTien       = @SoTienMoi,
            GhiChu       = @GhiChu,
            NhanGD       = @NhanGD,
            NgayGiaoDich = @NgayGiaoDich,
            MaTaiKhoan   = @MaTKNguon,
            MaTaiKhoanDich = @MaTKDich,
            LapLai       = COALESCE(@LapLai, LapLai),
            ChuKyLapLai  = COALESCE(@ChuKyLapLai, ChuKyLapLai),
            NgayCapNhat  = GETDATE()
        WHERE MaGiaoDich = @MaGiaoDich;

        -- Cộng trừ số tiền mới
        IF @PhanLoai = 'Income'
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTienMoi WHERE MaTaiKhoan = @MaTKNguon;
        ELSE IF @PhanLoai = 'Expense'
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTienMoi WHERE MaTaiKhoan = @MaTKNguon;
        ELSE IF @PhanLoai = 'Transfer'
        BEGIN
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTienMoi WHERE MaTaiKhoan = @MaTKNguon;
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTienMoi WHERE MaTaiKhoan = @MaTKDich;
        END

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END;
GO

-- ============================================================
-- SP 4: Xóa mềm giao dịch (Soft Delete)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_XoaGiaoDich
    @MaGiaoDich  VARCHAR(128),
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @SoTien     DECIMAL(18,2);
    DECLARE @PhanLoai   VARCHAR(20);
    DECLARE @MaTaiKhoan INT;
    DECLARE @MaTKDich   INT;

    SELECT @SoTien = SoTien, @PhanLoai = PhanLoaiGiaoDich,
           @MaTaiKhoan = MaTaiKhoan, @MaTKDich = MaTaiKhoanDich
    FROM GiaoDich
    WHERE MaGiaoDich = @MaGiaoDich AND MaNguoiDung = @MaNguoiDung AND DaXoa = 0;

    IF @SoTien IS NULL BEGIN RAISERROR(N'Giao dịch không tồn tại.', 16, 1); RETURN; END

    BEGIN TRY
        BEGIN TRANSACTION;

        IF @PhanLoai = 'Income'
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTien WHERE MaTaiKhoan = @MaTaiKhoan;
        ELSE IF @PhanLoai = 'Expense'
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTien WHERE MaTaiKhoan = @MaTaiKhoan;
        ELSE IF @PhanLoai = 'Transfer'
        BEGIN
            UPDATE TaiKhoan SET SoDu = SoDu + @SoTien WHERE MaTaiKhoan = @MaTaiKhoan;
            UPDATE TaiKhoan SET SoDu = SoDu - @SoTien WHERE MaTaiKhoan = @MaTKDich;
        END

        UPDATE GiaoDich
        SET DaXoa = 1, NgayXoa = GETDATE(), NgayCapNhat = GETDATE()
        WHERE MaGiaoDich = @MaGiaoDich;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END;
GO

-- ============================================================
-- SP 5: Thống kê tiến trình ngân sách (Budget Progress)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayTienTrinhNganSach
    @MaNguoiDung VARCHAR(128),
    @ThangNam    VARCHAR(7)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ns.MaNganSach,
        ns.TenNganSach,
        ns.ChuKy,
        dm.MaDanhMuc,
        dm.TenDanhMuc,
        dm.BieuTuong,
        dm.MauSac,
        ns.GioiHanChiTieu,
        ISNULL(SUM(gd.SoTien), 0) AS SoTienDaChi,
        CAST(ISNULL(SUM(gd.SoTien), 0) * 100.0 / ns.GioiHanChiTieu AS DECIMAL(5,2)) AS PhanTram,
        CASE
            WHEN ISNULL(SUM(gd.SoTien), 0) * 100.0 / ns.GioiHanChiTieu >= 90 THEN 'DANGER'
            WHEN ISNULL(SUM(gd.SoTien), 0) * 100.0 / ns.GioiHanChiTieu >= 70 THEN 'WARNING'
            ELSE 'SAFE'
        END AS TrangThai
    FROM NganSach ns
    INNER JOIN DanhMuc dm ON ns.MaDanhMuc = dm.MaDanhMuc
    LEFT JOIN GiaoDich gd ON dm.MaDanhMuc = gd.MaDanhMuc
        AND gd.MaNguoiDung     = @MaNguoiDung
        AND gd.PhanLoaiGiaoDich = 'Expense'
        AND gd.DaXoa           = 0
        AND FORMAT(gd.NgayGiaoDich, 'yyyy-MM') = @ThangNam
    WHERE ns.MaNguoiDung = @MaNguoiDung
      AND ns.ThangNam    = @ThangNam
      AND ns.DaXoa       = 0
    GROUP BY ns.MaNganSach, ns.TenNganSach, ns.ChuKy, dm.MaDanhMuc,
             dm.TenDanhMuc, dm.BieuTuong, dm.MauSac, ns.GioiHanChiTieu;
END;
GO

-- ============================================================
-- SP 6: Thống kê tháng (Monthly Stats cho Activity screen)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayThongKe
    @MaNguoiDung VARCHAR(128),
    @ThangNam    VARCHAR(7)
AS
BEGIN
    SET NOCOUNT ON;

    -- Tổng thu, tổng chi, số dư tháng
    SELECT
        ISNULL(SUM(CASE WHEN PhanLoaiGiaoDich = 'Income'  THEN SoTien ELSE 0 END), 0) AS TongThu,
        ISNULL(SUM(CASE WHEN PhanLoaiGiaoDich = 'Expense' THEN SoTien ELSE 0 END), 0) AS TongChi,
        ISNULL(SUM(CASE WHEN PhanLoaiGiaoDich = 'Income'  THEN SoTien
                        WHEN PhanLoaiGiaoDich = 'Expense' THEN -SoTien ELSE 0 END), 0) AS SoDuThang
    FROM GiaoDich
    WHERE MaNguoiDung = @MaNguoiDung
      AND DaXoa = 0
      AND FORMAT(NgayGiaoDich, 'yyyy-MM') = @ThangNam;

    -- Phân bổ chi tiêu theo danh mục (cho Pie Chart)
    SELECT
        dm.MaDanhMuc,
        dm.TenDanhMuc,
        dm.BieuTuong,
        dm.MauSac,
        SUM(gd.SoTien) AS TongChi,
        CAST(SUM(gd.SoTien) * 100.0 /
            NULLIF((SELECT SUM(SoTien) FROM GiaoDich
                    WHERE MaNguoiDung = @MaNguoiDung AND PhanLoaiGiaoDich = 'Expense'
                      AND DaXoa = 0 AND FORMAT(NgayGiaoDich,'yyyy-MM') = @ThangNam), 0)
        AS DECIMAL(5,2)) AS PhanTram
    FROM GiaoDich gd
    INNER JOIN DanhMuc dm ON gd.MaDanhMuc = dm.MaDanhMuc
    WHERE gd.MaNguoiDung = @MaNguoiDung
      AND gd.PhanLoaiGiaoDich = 'Expense'
      AND gd.DaXoa = 0
      AND FORMAT(gd.NgayGiaoDich, 'yyyy-MM') = @ThangNam
    GROUP BY dm.MaDanhMuc, dm.TenDanhMuc, dm.BieuTuong, dm.MauSac
    ORDER BY TongChi DESC;
END;
GO

-- ============================================================
-- SP 7: CRUD Tài khoản (Wallet)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayDanhSachVi
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT MaTaiKhoan, TenTaiKhoan, LoaiTaiKhoan, SoDu, LoaiTienTe, BieuTuong, MauSac, NgayTao
    FROM TaiKhoan
    WHERE MaNguoiDung = @MaNguoiDung AND DaXoa = 0
    ORDER BY NgayTao ASC;
END;
GO

CREATE OR ALTER PROCEDURE sp_TaoVi
    @MaNguoiDung  VARCHAR(128),
    @TenTaiKhoan  NVARCHAR(100),
    @LoaiTaiKhoan NVARCHAR(50),
    @SoDuBanDau   DECIMAL(18,2)        = 0,
    @BieuTuong    NVARCHAR(100) = NULL,
    @MauSac       VARCHAR(20)   = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO TaiKhoan (MaNguoiDung, TenTaiKhoan, LoaiTaiKhoan, SoDu, BieuTuong, MauSac)
    VALUES (@MaNguoiDung, @TenTaiKhoan, @LoaiTaiKhoan, @SoDuBanDau, @BieuTuong, @MauSac);
    SELECT SCOPE_IDENTITY() AS MaTaiKhoanMoi;
END;
GO

CREATE OR ALTER PROCEDURE sp_CapNhatVi
    @MaTaiKhoan   INT,
    @MaNguoiDung  VARCHAR(128),
    @TenTaiKhoan  NVARCHAR(100),
    @LoaiTaiKhoan NVARCHAR(50),
    @BieuTuong    NVARCHAR(100) = NULL,
    @MauSac       VARCHAR(20)   = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE TaiKhoan
    SET TenTaiKhoan = @TenTaiKhoan, LoaiTaiKhoan = @LoaiTaiKhoan,
        BieuTuong = @BieuTuong, MauSac = @MauSac, NgayCapNhat = GETDATE()
    WHERE MaTaiKhoan = @MaTaiKhoan AND MaNguoiDung = @MaNguoiDung AND DaXoa = 0;
END;
GO

CREATE OR ALTER PROCEDURE sp_XoaVi
    @MaTaiKhoan  INT,
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM GiaoDich WHERE MaTaiKhoan = @MaTaiKhoan AND DaXoa = 0)
    BEGIN
        RAISERROR(N'Ví đang có giao dịch, không thể xóa. Hãy xóa giao dịch trước.', 16, 1);
        RETURN;
    END
    UPDATE TaiKhoan SET DaXoa = 1, NgayXoa = GETDATE()
    WHERE MaTaiKhoan = @MaTaiKhoan AND MaNguoiDung = @MaNguoiDung;
END;
GO

-- ============================================================
-- SP 7b: Xóa ví kèm xử lý giao dịch (xóa hoặc chuyển)
-- ============================================================
CREATE OR ALTER PROCEDURE sp_XoaViCoXuLyGiaoDich
    @MaTaiKhoan     INT,
    @MaNguoiDung    VARCHAR(128),
    @HanhDong       VARCHAR(20),  -- 'DeleteTransactions' | 'TransferTransactions'
    @MaTaiKhoanMoi  INT           = NULL  -- Ví đích (khi TransferTransactions)
AS
BEGIN
    SET NOCOUNT ON;

    IF @HanhDong = 'TransferTransactions' AND @MaTaiKhoanMoi IS NULL
    BEGIN
        RAISERROR(N'Phải chọn ví đích để chuyển giao dịch.', 16, 1);
        RETURN;
    END

    IF @HanhDong = 'TransferTransactions' AND @MaTaiKhoan = @MaTaiKhoanMoi
    BEGIN
        RAISERROR(N'Không thể chuyển giao dịch về cùng ví.', 16, 1);
        RETURN;
    END

    BEGIN TRY
        BEGIN TRANSACTION;

        IF @HanhDong = 'DeleteTransactions'
        BEGIN
            -- Xóa mềm tất cả giao dịch của ví và hoàn lại số dư
            UPDATE GiaoDich SET DaXoa = 1, NgayXoa = GETDATE(), NgayCapNhat = GETDATE()
            WHERE MaTaiKhoan = @MaTaiKhoan AND DaXoa = 0;
        END
        ELSE IF @HanhDong = 'TransferTransactions'
        BEGIN
            -- Chuyển giao dịch sang ví mới (cả nguồn và đích nếu là Transfer)
            UPDATE GiaoDich SET MaTaiKhoan = @MaTaiKhoanMoi, NgayCapNhat = GETDATE()
            WHERE MaTaiKhoan = @MaTaiKhoan AND DaXoa = 0;

            -- Cập nhật MaTaiKhoanDich cho các giao dịch Transfer có đích là ví bị xóa
            UPDATE GiaoDich SET MaTaiKhoanDich = @MaTaiKhoanMoi, NgayCapNhat = GETDATE()
            WHERE MaTaiKhoanDich = @MaTaiKhoan AND DaXoa = 0;
        END

        -- Xóa mềm ví
        UPDATE TaiKhoan SET DaXoa = 1, NgayXoa = GETDATE()
        WHERE MaTaiKhoan = @MaTaiKhoan AND MaNguoiDung = @MaNguoiDung;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END;
GO

-- ============================================================
-- SP 8: CRUD Ngân sách
-- ============================================================
CREATE OR ALTER PROCEDURE sp_TaoNganSach
    @MaNguoiDung    VARCHAR(128),
    @TenNganSach    NVARCHAR(100),
    @MaDanhMuc      INT,
    @GioiHanChiTieu DECIMAL(18,2),
    @ThangNam       VARCHAR(7),
    @ChuKy          VARCHAR(20) = 'Monthly',
    @NgayBatDau     DATE        = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @NgayBatDau IS NULL SET @NgayBatDau = CAST(GETDATE() AS DATE);

    INSERT INTO NganSach (MaNguoiDung, TenNganSach, MaDanhMuc, GioiHanChiTieu, ThangNam, ChuKy, NgayBatDau)
    VALUES (@MaNguoiDung, @TenNganSach, @MaDanhMuc, @GioiHanChiTieu, @ThangNam, @ChuKy, @NgayBatDau);

    SELECT SCOPE_IDENTITY() AS MaNganSachMoi;
END;
GO

CREATE OR ALTER PROCEDURE sp_CapNhatNganSach
    @MaNganSach     INT,
    @MaNguoiDung    VARCHAR(128),
    @TenNganSach    NVARCHAR(100),
    @GioiHanChiTieu DECIMAL(18,2),
    @MaDanhMuc      INT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE NganSach
    SET TenNganSach = @TenNganSach, GioiHanChiTieu = @GioiHanChiTieu,
        MaDanhMuc = @MaDanhMuc, NgayCapNhat = GETDATE()
    WHERE MaNganSach = @MaNganSach AND MaNguoiDung = @MaNguoiDung AND DaXoa = 0;
END;
GO

CREATE OR ALTER PROCEDURE sp_XoaNganSach
    @MaNganSach  INT,
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE NganSach SET DaXoa = 1, NgayXoa = GETDATE()
    WHERE MaNganSach = @MaNganSach AND MaNguoiDung = @MaNguoiDung;
END;
GO

-- ============================================================
-- SP 9: Lấy danh sách danh mục
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayDanhMuc
    @MaNguoiDung VARCHAR(128),
    @LoaiDanhMuc VARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT MaDanhMuc, TenDanhMuc, LoaiDanhMuc, BieuTuong, MauSac,
           CASE WHEN MaNguoiDung IS NULL THEN 1 ELSE 0 END AS LaDanhMucHeThong
    FROM DanhMuc
    WHERE (MaNguoiDung IS NULL OR MaNguoiDung = @MaNguoiDung)
      AND DaXoa = 0
      AND (@LoaiDanhMuc IS NULL OR LoaiDanhMuc = @LoaiDanhMuc)
    ORDER BY LaDanhMucHeThong DESC, TenDanhMuc ASC;
END;
GO

-- ============================================================
-- SP 9b: Tạo danh mục mới
-- ============================================================
CREATE OR ALTER PROCEDURE sp_TaoDanhMuc
    @MaNguoiDung VARCHAR(128),
    @TenDanhMuc  NVARCHAR(100),
    @LoaiDanhMuc VARCHAR(20),
    @BieuTuong   NVARCHAR(10)  = '📂',
    @MauSac      VARCHAR(20)   = '#6C5CE7'
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO DanhMuc (MaNguoiDung, TenDanhMuc, LoaiDanhMuc, BieuTuong, MauSac)
    VALUES (@MaNguoiDung, @TenDanhMuc, @LoaiDanhMuc, @BieuTuong, @MauSac);
    
    SELECT MaDanhMuc, TenDanhMuc, LoaiDanhMuc, BieuTuong, MauSac, 0 AS LaDanhMucHeThong
    FROM DanhMuc
    WHERE MaDanhMuc = SCOPE_IDENTITY();
END;
GO

-- ============================================================
-- SP 9c: Cập nhật danh mục
-- ============================================================
CREATE OR ALTER PROCEDURE sp_CapNhatDanhMuc
    @MaDanhMuc   INT,
    @MaNguoiDung VARCHAR(128),
    @TenDanhMuc  NVARCHAR(100),
    @BieuTuong   NVARCHAR(10)  = NULL,
    @MauSac      VARCHAR(20)   = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE DanhMuc
    SET TenDanhMuc = @TenDanhMuc,
        BieuTuong  = COALESCE(@BieuTuong, BieuTuong),
        MauSac     = COALESCE(@MauSac, MauSac),
        NgayCapNhat = GETDATE()
    WHERE MaDanhMuc = @MaDanhMuc
      AND (MaNguoiDung IS NULL OR MaNguoiDung = @MaNguoiDung);
END;
GO

-- ============================================================
-- SP 9d: Xóa danh mục
-- ============================================================
CREATE OR ALTER PROCEDURE sp_XoaDanhMuc
    @MaDanhMuc   INT,
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE DanhMuc
    SET DaXoa = 1, NgayXoa = GETDATE()
    WHERE MaDanhMuc = @MaDanhMuc
      AND MaNguoiDung = @MaNguoiDung
      AND MaNguoiDung IS NOT NULL;
END;
GO

-- ============================================================
-- SP 10: Lấy thông tin user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayThongTinUser
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT MaNguoiDung, HoTen, Email, LoaiTaiKhoan, NgayHetHanPremium, AnhDaiDien, NgayTao
    FROM NguoiDung
    WHERE MaNguoiDung = @MaNguoiDung;
END;
GO

-- ============================================================
-- SP 11: Cập nhật Premium status
-- ============================================================
CREATE OR ALTER PROCEDURE sp_NangCapPremium
    @MaNguoiDung     VARCHAR(128),
    @GoiCuoc         VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @NgayHetHan DATETIME = NULL;

    IF @GoiCuoc = '1month'
        SET @NgayHetHan = DATEADD(MONTH, 1, GETDATE());
    ELSE IF @GoiCuoc = '12months'
        SET @NgayHetHan = DATEADD(MONTH, 12, GETDATE());

    UPDATE NguoiDung
    SET LoaiTaiKhoan     = 'Premium',
        NgayHetHanPremium = @NgayHetHan,
        NgayCapNhat       = GETDATE()
    WHERE MaNguoiDung = @MaNguoiDung;

    SELECT MaNguoiDung, LoaiTaiKhoan, NgayHetHanPremium
    FROM NguoiDung WHERE MaNguoiDung = @MaNguoiDung;
END;
GO

-- ============================================================
-- SP 12: Lấy thông báo
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LayThongBao
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT MaThongBao, TieuDe, NoiDung, LoaiThongBao, DaDoc, NgayTao
    FROM ThongBao
    WHERE MaNguoiDung = @MaNguoiDung
    ORDER BY NgayTao DESC;
END;
GO

-- ============================================================
-- SP 13: Đánh dấu thông báo đã đọc
-- ============================================================
CREATE OR ALTER PROCEDURE sp_DocThongBao
    @MaThongBao  INT,
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE ThongBao SET DaDoc = 1
    WHERE MaThongBao = @MaThongBao AND MaNguoiDung = @MaNguoiDung;
END;
GO

-- ============================================================
-- SP 14: Tạo thông báo budget alert
-- ============================================================
CREATE OR ALTER PROCEDURE sp_KiemTraNganSachCanhBao
    @MaNguoiDung VARCHAR(128),
    @ThangNam    VARCHAR(7)
AS
BEGIN
    SET NOCOUNT ON;

    -- Tìm ngân sách đạt >= 80% và chưa có thông báo hôm nay
    INSERT INTO ThongBao (MaNguoiDung, TieuDe, NoiDung, LoaiThongBao)
    SELECT
        @MaNguoiDung,
        N'⚠️ Cảnh báo ngân sách: ' + ns.TenNganSach,
        N'Ngân sách "' + ns.TenNganSach + N'" đã đạt ' +
            CAST(CAST(ISNULL(SUM(gd.SoTien),0) * 100.0 / ns.GioiHanChiTieu AS DECIMAL(5,0)) AS NVARCHAR(10)) +
            N'% hạn mức tháng này.',
        'BudgetAlert'
    FROM NganSach ns
    INNER JOIN DanhMuc dm ON ns.MaDanhMuc = dm.MaDanhMuc
    LEFT JOIN GiaoDich gd ON dm.MaDanhMuc = gd.MaDanhMuc
        AND gd.MaNguoiDung = @MaNguoiDung
        AND gd.PhanLoaiGiaoDich = 'Expense'
        AND gd.DaXoa = 0
        AND FORMAT(gd.NgayGiaoDich, 'yyyy-MM') = @ThangNam
    WHERE ns.MaNguoiDung = @MaNguoiDung
      AND ns.ThangNam = @ThangNam
      AND ns.DaXoa = 0
    GROUP BY ns.MaNganSach, ns.TenNganSach, ns.GioiHanChiTieu
    HAVING ISNULL(SUM(gd.SoTien),0) * 100.0 / ns.GioiHanChiTieu >= 80
       AND NOT EXISTS (
           SELECT 1 FROM ThongBao
           WHERE MaNguoiDung = @MaNguoiDung
             AND LoaiThongBao = 'BudgetAlert'
             AND CAST(NgayTao AS DATE) = CAST(GETDATE() AS DATE)
       );
END;
GO

PRINT N'✅ Tất cả Stored Procedures đã được tạo thành công!';
GO

-- ============================================================
-- 04_UPDATE_NOTIFICATIONS.SQL 
-- Bổ sung Stored Procedure đánh dấu đọc tất cả thông báo
-- ============================================================
USE SpendeeDB;
GO

-- ============================================================
-- SP 15: Đánh dấu tất cả thông báo đã đọc
-- ============================================================
CREATE OR ALTER PROCEDURE sp_DocTatCaThongBao
    @MaNguoiDung VARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE ThongBao 
    SET DaDoc = 1
    WHERE MaNguoiDung = @MaNguoiDung AND DaDoc = 0;
END;
GO

PRINT N'✅ Đã nạp thành công procedure đánh dấu tất cả thông báo đã đọc!';
GO

-- ============================================================
-- MIGRATION: THÊM TÍNH NĂNG LIÊN KẾT NGÂN HÀNG
-- ============================================================
USE SpendeeDB;
GO

-- 1. Thêm cột vào bảng TaiKhoan để lưu metadata ngân hàng
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('TaiKhoan') AND name = 'LaLienKet')
BEGIN
    ALTER TABLE TaiKhoan ADD 
        LaLienKet   BIT NOT NULL DEFAULT 0,
        TenNganHang NVARCHAR(100) NULL,
        SoTaiKhoan  VARCHAR(50)  NULL,
        ChuTaiKhoan NVARCHAR(100) NULL;
    PRINT N'✅ Đã thêm các cột liên kết ngân hàng vào bảng TaiKhoan';
END
GO

-- 2. Stored Procedure xử lý liên kết (Tạo ví loại ngân hàng)
CREATE OR ALTER PROCEDURE sp_LienKetNganHang
    @MaNguoiDung  VARCHAR(128),
    @TenNganHang  NVARCHAR(100),
    @SoTaiKhoan   VARCHAR(50),
    @ChuTaiKhoan  NVARCHAR(100),
    @SoDuBanDau   DECIMAL(18,2) = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    INSERT INTO TaiKhoan (
        MaNguoiDung, TenTaiKhoan, LoaiTaiKhoan, SoDu, BieuTuong, MauSac, 
        LaLienKet, TenNganHang, SoTaiKhoan, ChuTaiKhoan
    )
    VALUES (
        @MaNguoiDung, 
        @TenNganHang + ' (*' + RIGHT(@SoTaiKhoan, 4) + ')', 
        N'Tài khoản ngân hàng', 
        @SoDuBanDau, 
        N'🏦', 
        '#2ecc71', -- Màu xanh lá ngân hàng
        1, 
        @TenNganHang, 
        @SoTaiKhoan, 
        @ChuTaiKhoan
    );

    SELECT * FROM TaiKhoan WHERE MaTaiKhoan = SCOPE_IDENTITY();
END;
GO

PRINT N'✅ Migration ngân hàng hoàn tất!';
GO

-- ============================================================
-- 06_AUTH_UPDATE.SQL - Thêm cột SoDienThoai và cập nhật seed data
-- Chạy sau khi đã chạy 01-05 scripts
-- ============================================================
USE SpendeeDB;
GO

-- Thêm cột số điện thoại nếu chưa tồn tại
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('NguoiDung') AND name = 'SoDienThoai')
BEGIN
    ALTER TABLE NguoiDung ADD SoDienThoai VARCHAR(20) NULL;
    PRINT N'✅ Đã thêm cột SoDienThoai vào bảng NguoiDung';
END
GO

-- Thêm cột DaXoa nếu chưa tồn tại
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('NguoiDung') AND name = 'DaXoa')
BEGIN
    ALTER TABLE NguoiDung ADD DaXoa BIT NOT NULL DEFAULT 0;
    PRINT N'✅ Đã thêm cột DaXoa vào bảng NguoiDung';
END
GO

-- Cập nhật user mẫu có số điện thoại
UPDATE NguoiDung SET SoDienThoai = '0912345678'
WHERE MaNguoiDung = 'user-001' AND SoDienThoai IS NULL;

UPDATE NguoiDung SET SoDienThoai = '0987654321'
WHERE MaNguoiDung = 'user-002' AND SoDienThoai IS NULL;
GO

PRINT N'✅ Cập nhật authentication hoàn tất!';
PRINT N'   Test Users:';
PRINT N'   - Premium: 0912345678 / an@example.com';
PRINT N'   - Free:    0987654321 / binh@example.com';
GO

