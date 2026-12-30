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
- User/khách: `/explore` lọc tỉnh/thành và danh mục từ API

## Luồng Giai đoạn 3

- Admin: `/admin/destinations` lọc, tạo/sửa, upload ảnh local, xuất bản hoặc ẩn
- User/khách: trang chủ, `/explore` danh sách card, `/destinations/:id` chi tiết và bản đồ Leaflet
- Khách chỉ thấy địa điểm `PUBLISHED`

## Luồng Giai đoạn 4

- Admin: `/admin/festivals` lọc, tạo/sửa, chọn nhiều địa điểm, upload một ảnh local, xuất bản hoặc ẩn
- User/khách: `/festivals` danh sách card, `/festivals/:id` chi tiết, thời gian, ảnh và liên kết tới địa điểm
- Khách chỉ thấy lễ hội `PUBLISHED`. Ẩn lễ hội dùng trạng thái `CANCELLED`.

## Luồng Giai đoạn 5

- User đăng nhập: `/itineraries` danh sách chuyến đi, `/itineraries/new` tạo chuyến đi, `/itineraries/:id` xem và quản lý theo ngày, `/itineraries/:id/edit` sửa chuyến đi.
- Thêm địa điểm vào lịch trình từ `/explore` hoặc trang chi tiết địa điểm.
- Admin không có màn quản lý lịch trình cá nhân của User.

## Luồng Giai đoạn 6

- `/itineraries/:id`: bản đồ Leaflet/OpenStreetMap các điểm tham quan, lọc theo ngày; điểm chưa có tọa độ vẫn xuất hiện trong danh sách.
- `/itineraries/:id`: thêm, sửa, xóa khoản chi; lọc theo loại và nhóm; xem tổng dự kiến và thực tế của chuyến đi và từng nhóm.
- Lưu hoặc bỏ lưu địa điểm tại trang chủ, `/explore` và trang chi tiết địa điểm.
- `/favorites`: danh sách địa điểm yêu thích có phân trang, yêu cầu đăng nhập.

## Triển khai Giai đoạn 7

Frontend được build thành file tĩnh và phục vụ bằng Nginx. Cấu hình Docker Compose đầy đủ nằm trong `duxuan_backend/compose.yaml`; xem mục triển khai trong README của Backend.

- Bản Docker gọi API cùng domain qua Nginx.
- `VITE_API_BASE_URL` là biến lúc build. Nếu phục vụ Frontend và Backend ở hai domain khác nhau, đặt biến này khi build.
- Các trang được tải theo từng route. Đường dẫn không tồn tại hiển thị trang không tìm thấy.
- GitHub Actions chạy lint, build và tạo Docker image.

## Quyết định đã chốt

- Cookie httpOnly cho JWT
- Avatar chỉ nhập URL
- Role `USER` / `ADMIN`
- Không đổi mật khẩu trong MVP
- Phạm vi dữ liệu mẫu: 34 tỉnh/thành. Khách chỉ thấy địa điểm `PUBLISHED`; địa điểm nháp toàn quốc chỉ hiện trong Admin.
- Chỉ Admin đăng địa điểm
- Ảnh địa điểm upload local, tối đa 5MB
- Lễ hội MVP: một khoảng `start_date`/`end_date`, chưa có `festival_occurrences`
- Ảnh lễ hội upload local, mỗi lễ hội một `image_url`
- Lịch trình MVP chỉ riêng tư; chia sẻ để phiên bản sau
