# Spendee - Hệ Thống Quản Lý Tài Chính Cá Nhân

Spendee là ứng dụng Web SPA hiện đại quản lý tài chính cá nhân với giao diện Glassmorphism.

## I. Yêu cầu môi trường

- **Node.js** 16.14+ (hoặc mới hơn)
- **Microsoft SQL Server** 2019+ (Express/Developer/Standard)
- **Hệ điều hành:** Windows (khuyên dùng cho Windows Authentication)

## II. Thiết lập Cơ sở dữ liệu

1. Mở **SQL Server Management Studio (SSMS)**
2. Chạy file `database/SQLServer_v1.3.sql` (Chạy **toàn bộ file một lần**, file này đã bao gồm schema, seed data, và tất cả stored procedures)
3. Kiểm tra database `SpendeeDB` đã được tạo với dữ liệu mẫu gồm:
   - **User Premium:** `an@example.com` / `0912345678`
   - **User Free:** `binh@example.com` / `0987654321`

## III. Cấu hình & Khởi chạy

1. Cài đặt dependencies:
```bash
npm install
```

2. Cấu hình file `.env`:
```
PORT=3000
DB_SERVER=localhost
DB_NAME=SpendeeDB
DB_TRUSTED_CONNECTION=true
```
- Nếu dùng **SQL Server Authentication**, thêm: `DB_USER=sa` và `DB_PASSWORD=...`
- Nếu dùng **Windows Authentication**, để `DB_USER` và `DB_PASSWORD` trống, đặt `DB_TRUSTED_CONNECTION=true`

3. Khởi chạy:
```bash
npm start
```

4. Truy cập: `http://localhost:3000`

### OTP mặc định (cho demo): `123456`

## IV. Tài khoản Demo

| Tài khoản | Email | Số điện thoại | Loại |
|-----------|-------|---------------|------|
| An | an@example.com | 0912345678 | Premium |
| Bình | binh@example.com | 0987654321 | Free |

## V. Kịch Bản Demo

1. **Đăng nhập** bằng số điện thoại: `0912345678`, OTP: `123456`
2. **Xem dòng thời gian** với giao dịch mẫu
3. **Thêm giao dịch** mới (thu/chi/chuyển tiền)
4. **Quản lý ví** - tạo/xóa ví, xem tổng tài sản
5. **Ngân sách** - tạo hạn mức chi tiêu theo danh mục
6. **Thống kê** - biểu đồ tròn, thông báo
7. **Premium** - nâng cấp tài khoản (giả lập)
8. **Magic AI Scan** - quét hóa đơn tự động (demo, tạo giao dịch ngẫu nhiên)

## VI. Demo bằng SQL (Live Sync)

Trong thư mục `demo-sql/` có các script để chạy trực tiếp trong SSMS trong khi ứng dụng đang chạy. Dữ liệu sẽ tự động cập nhật sau ~5 giây.

## VII. Cấu trúc project

```
Spendee/
├── database/          # Script SQL (schema + seed + stored procedures)
├── demo-sql/          # Script SQL cho live demo
├── public/            # Frontend SPA
│   ├── css/           # Stylesheets
│   ├── js/            # JavaScript
│   │   ├── screens/   # Màn hình (login, timeline, wallet, budget, activity, more)
│   │   └── components/# Component dùng chung (modal, toast, chart, form)
│   └── index.html     # Entry point
├── src/               # Backend (Node.js + Express)
│   ├── config/        # Cấu hình database
│   ├── controllers/   # Business logic
│   ├── middleware/     # Xác thực
│   └── routes/        # API routes
└── .env               # Biến môi trường
```
