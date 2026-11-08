# Database & PostgreSQL Rules (Prisma ORM)

Quy chuẩn này áp dụng cho toàn bộ hoạt động thiết kế cơ sở dữ liệu, sửa đổi schema, viết migration và truy vấn dữ liệu trong dự án.

---

## 1. Công Nghệ & Cấu Hình

- **Hệ quản trị CSDL:** PostgreSQL
- **ORM:** Prisma 5.22.0
- **File Schema:** `back-end/prisma/schema.prisma`
- **Biến môi trường:** `DATABASE_URL="postgresql://user:password@localhost:5432/dbname?schema=public"`

---

## 2. Quy Chuẩn Đặt Tên Trong Schema Prisma

1. **Model Name:** Viết theo chuẩn `PascalCase` ở số ít (ví dụ: `User`, `EmailVerification`, `Tool`, `ToolPackage`, `Order`, `PaymentProof`).
2. **Table Mapping:** Bắt buộc sử dụng `@@map("snake_case_plural")` để tên bảng trong CSDL luôn ở dạng chữ thường số nhiều:
   ```prisma
   model EmailVerification {
     // ...
     @@map("email_verifications")
   }
   ```
3. **Field Mapping:**
   - Trong TypeScript / Prisma Model: dùng `camelCase`.
   - Trong Database Column: dùng `snake_case` qua `@map("column_name")`:
     ```prisma
     googleId  String?  @unique @map("google_id")
     avatarUrl String?  @map("avatar_url")
     createdAt DateTime @default(now()) @map("created_at")
     updatedAt DateTime @updatedAt @map("updated_at")
     ```
4. **Primary Keys:**
   - Mọi bảng đều phải có khóa chính là `id String @id @default(uuid())`.
5. **Enums:**
   - Tên Enum dùng `PascalCase` (`Role`, `OrderStatus`, `PaymentMethod`, `PaymentStatus`).
   - Các giá trị Enum viết hoa toàn bộ theo dạng `UPPER_SNAKE_CASE` (`USER`, `ADMIN`, `PENDING_PAYMENT`, `BANK_TRANSFER`).

---

## 3. Quy Chuẩn Khóa Ngoại & Quan Hệ (Relations)

- **Explicit Foreign Key Names:** Đặt tên rõ ràng kèm `@map("<model>_id")` (ví dụ `userId String @map("user_id")`).
- **Referential Actions:** Bắt buộc chỉ định rõ hành vi khi xóa bản ghi:
  - Dùng `onDelete: Cascade` cho dữ liệu phụ thuộc không thể tồn tại độc lập (ví dụ: `ToolPackage` phụ thuộc `Tool`, `PaymentProof` phụ thuộc `Order`).
  - Dùng `onDelete: Restrict` cho các liên kết nghiệp vụ tài chính quan trọng không được phép xóa nhầm (ví dụ: `Order` phụ thuộc `User`, `Tool`, `Package`).

---

## 4. Bảo Mật Truy Vấn (Projection Masks)

- **Cấm:** Không bao giờ dùng `findUnique` hoặc `findMany` mà không kiểm soát các trường nhạy cảm trả về.
- **Bắt buộc:** Khai báo Selection Objects tại Repository:
  ```typescript
  export const userAuthSelect = {
    id: true,
    email: true,
    name: true,
    avatarUrl: true,
    role: true,
    createdAt: true,
  } as const;
  ```
  Trường `password` và `otp` tuyệt đối không xuất hiện trong các select object này.

---

## 5. Quy Chuẩn Giao Dịch Dữ Liệu (Transactions)

- Mọi thao tác cập nhật dữ liệu đa bước hoặc liên quan từ 2 bảng trở lên bắt buộc phải thực thi bên trong `prisma.$transaction`.
- Có 2 cú pháp transaction được chấp nhận:
  1. **Batch Array:** Khi các lệnh độc lập và chạy đồng thời:
     ```typescript
     const [newUser] = await prisma.$transaction([
       prisma.user.create({ data: userData, select: userAuthSelect }),
       prisma.emailVerification.delete({ where: { email } }),
     ]);
     ```
  2. **Interactive Transaction:** Khi lệnh sau cần dữ liệu hoặc ID từ kết quả của lệnh trước:
     ```typescript
     await prisma.$transaction(async (tx) => {
       const order = await tx.order.create({ ... });
       await tx.paymentProof.create({ data: { orderId: order.id, ... } });
     });
     ```

---

## 6. Quy Trình Thay Đổi Schema & Migration

1. **Tuyệt đối không sửa trực tiếp trong CSDL:** Mọi thay đổi về cấu trúc bảng bắt buộc phải xuất phát từ việc sửa file `back-end/prisma/schema.prisma`.
2. **Tạo Migration bằng lệnh:**
   ```bash
   npm run prisma:migrate -- --name <ten_thay_doi_ngan_gon>
   ```
   (hoặc `npx prisma migrate dev --name <ten_migration>`).
3. **Cập nhật Prisma Client:** Chạy `npm run prisma:generate` để đồng bộ types cho TypeScript.
4. **Seed Data:** Nếu thêm bảng mới cần dữ liệu mẫu, cập nhật vào file `back-end/prisma/seed.ts`.

