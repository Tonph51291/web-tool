# Backend Quality Checklist (Node.js & Express)

Checklist này phải được kiểm tra trước khi hoàn thành bất kỳ API endpoint hoặc module nào ở phía Backend (`back-end/`).

---

## 1. Cấu Trúc Module & Phân Tầng
- [ ] Module đặt tại `src/modules/<module_name>/`.
- [ ] Tuân thủ mô hình phân tầng:
  - `routes/` (hoặc `<module>.routes.ts`)
  - `controllers/` (hoặc `<module>.controller.ts`)
  - `services/` (hoặc `<module>.service.ts`)
  - `repositories/` (hoặc `<module>.repository.ts`)
  - `validators/` (hoặc `<module>.validation.ts`)
  - `types/` (hoặc `<module>.types.ts`)
- [ ] Mọi relative import đều có đuôi `.js` (chuẩn Node ESM).
- [ ] Đăng ký route mới vào `src/app.ts` dưới prefix `/api/v1/<resource>`.

## 2. Validation & Input Sanitization
- [ ] Mọi endpoint nhận input đều gắn middleware `validateData(schema)`.
- [ ] Chuỗi email có `.trim().toLowerCase().email()`.
- [ ] Kiểu số có ràng buộc `.int().nonnegative()`.
- [ ] Zod schema tự động xuất inferred type bằng `z.infer<typeof schema>`.

## 3. Controllers & Services
- [ ] Controller chỉ nhận dữ liệu từ `req`, gọi Service và trả về qua `ApiResponse.success` hoặc `ApiResponse.created`.
- [ ] Controller không chứa logic tính toán nghiệp vụ hay truy vấn Prisma trực tiếp.
- [ ] Mọi method Controller đều bọc trong `try...catch` và gọi `next(error)`.
- [ ] Service không nhận đối tượng `req`, `res` của Express.
- [ ] Service ném lỗi nghiệp vụ bằng `ApiError` (`ApiError.badRequest`, `notFound`, `forbidden`, `unauthorized`, `conflict`).

## 4. Repositories & Database Operations
- [ ] Thao tác CSDL chỉ diễn ra trong Repository.
- [ ] Luôn sử dụng Select Mask (`select: { ... }`) để loại trừ các trường nhạy cảm (`password`, OTP nội bộ).
- [ ] Mọi thao tác ghi dữ liệu liên quan từ 2 bảng trở lên đều dùng `prisma.$transaction`.
- [ ] Không có câu truy vấn SQL thô hoặc hardcode ID trực tiếp.

## 5. Bảo Mật & RBAC
- [ ] Zero-Trust pricing: Đơn giá và tổng tiền thanh toán được tính toán strictly tại Backend, không nhận giá từ client.
- [ ] Endpoints yêu cầu đăng nhập có middleware `authenticate`.
- [ ] Endpoints yêu cầu quyền quản trị có middleware `authorize('ADMIN')`.
- [ ] Endpoints nhạy cảm có rate limiter (`authLimiter` hoặc tương đương).

## 6. Type Check & Compilation
- [ ] Chạy `npx tsc --noEmit` tại `back-end/` thành công không có lỗi type.

