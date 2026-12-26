# Du Xuân Frontend

Giao diện User và Admin cho nền tảng Du Xuân. React + TypeScript + Vite.

## Chạy local

Backend cần chạy trước tại `http://localhost:8080`.

```powershell
npm install
npm run dev
```

- User: `http://localhost:5173`
- Admin: `http://localhost:5173/admin/login`

Biến môi trường tùy chọn: `VITE_API_BASE_URL` (mặc định `http://localhost:8080`).

## Tài khoản kiểm thử

- Admin: `admin@duxuan.vn` / `Admin@123456`
- User: đăng ký tại `/register`

JWT nằm trong cookie httpOnly. Frontend luôn gửi `credentials: 'include'`. Khi API trả 401 (trừ login/register/`/me`), phiên bị xóa và route guard đưa về trang đăng nhập.

## Luồng Giai đoạn 1

- User: đăng ký, đăng nhập, hồ sơ, đăng xuất
- Admin: đăng nhập, danh sách User, tìm kiếm/lọc, xem/sửa, khóa/mở khóa

## Luồng Giai đoạn 2

- Admin: `/admin/provinces` thêm/sửa/ẩn tỉnh thành; `/admin/categories` thêm/sửa/xóa danh mục và slug
- User/khách: `/explore` lọc tỉnh/thành và danh mục từ API, empty state khi chưa có địa điểm

Phạm vi địa lý chưa chốt nên frontend không seed sẵn danh sách tỉnh. Năm danh mục đề xuất được Backend seed khi chạy Flyway.

## Quyết định đã chốt

- Cookie httpOnly cho JWT
- Avatar chỉ nhập URL
- Role `USER` / `ADMIN`
- Không đổi mật khẩu trong MVP
