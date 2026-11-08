# Workflow: Database Migration (PostgreSQL & Prisma)

Quy trình chuẩn khi thay đổi cấu trúc Cơ sở Dữ liệu để đảm bảo an toàn dữ liệu và tính toàn vẹn hệ thống.

---

## 1. Các Tình Huống Cần Migration
- Tạo bảng mới.
- Thêm cột mới vào bảng hiện có.
- Thay đổi kiểu dữ liệu của cột hoặc thêm ràng buộc (`unique`, `default`).
- Thêm quan hệ khóa ngoại (Foreign Key Relations).
- Bổ sung hoặc cập nhật Enums.

---

## 2. Quy Trình Thực Hiện

### Bước 1: Khảo Sát Tác Động (Impact Analysis)
- Đọc `back-end/prisma/schema.prisma` để xem các bảng hiện tại.
- Xác định các bảng bị ảnh hưởng bởi thay đổi.
- Lưu ý tính toàn vẹn dữ liệu: Nếu thêm cột bắt buộc (`non-nullable`) vào bảng đã có dữ liệu, bắt buộc phải cung cấp `@default(...)` hoặc xử lý migration 2 bước.

### Bước 2: Chỉnh Sửa `schema.prisma`
- Tuân thủ nghiêm ngặt quy tắc trong `rules/database-postgresql.md`:
  - `@@map("table_names")`
  - `@map("column_names")`
  - Khóa chính `id String @id @default(uuid())`
  - Ràng buộc quan hệ `onDelete: Cascade` hoặc `onDelete: Restrict`.

### Bước 3: Tạo Migration
Chạy lệnh trong thư mục `back-end/`:
```bash
npx prisma migrate dev --name <mo_ta_ngan_gon_bang_tieng_anh>
```
*Ví dụ:* `npx prisma migrate dev --name add_license_key_to_orders`

Prisma sẽ:
1. Tạo file migration SQL trong thư mục `back-end/prisma/migrations/`.
2. Áp dụng migration vào PostgreSQL Database cục bộ.
3. Tự động chạy `prisma generate` để cập nhật `@prisma/client`.

### Bước 4: Kiểm Tra Prisma Client Types
- Kiểm tra các file TypeScript import từ `@prisma/client` để đảm bảo types mới đã sẵn sàng.
- Cập nhật Repository và Select Masks tương ứng với các trường mới.

### Bước 5: Cập Nhật Seed Data (Nếu Cần)
- Mở `back-end/prisma/seed.ts`.
- Thêm dữ liệu mẫu tương ứng để phục vụ kiểm thử môi trường dev.
- Chạy thử `npm run prisma:seed` để kiểm tra tính hợp lệ của script seed.

