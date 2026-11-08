# Workflow: Code Review & Quality Assurance

Quy trình tự kiểm tra chất lượng mã nguồn (Self Code Review) của AI Agent trước khi hoàn tất nhiệm vụ.

---

## 1. Tiêu Chí Đánh Giá Tổng Thể

| Tiêu chí | Điểm kiểm tra chính |
| :--- | :--- |
| **Kiến trúc** | Tuân thủ Modular Monolith (Backend) và Feature-based Architecture (Frontend). |
| **Bảo mật** | Zero-Trust pricing, password hash bcrypt, không rò rỉ token/keys ra client. |
| **Toàn vẹn dữ liệu** | Transaction khi ghi từ 2 bảng, migration hợp lệ trong Prisma. |
| **Độ tin cậy** | Validation 2 đầu bằng Zod, Error handling tập trung qua ApiError & ApiResponse. |
| **Hiệu năng & Trải nghiệm** | Server Component vs Client Component hợp lý, Suspense bọc useSearchParams. |

---

## 2. Quy Trình Review 5 Bước

### Bước 1: Review Frontend (Next.js)
- [ ] Không có `"use client"` không cần thiết ở file `page.tsx` hoặc `layout.tsx`.
- [ ] Các client component có `useSearchParams` được bọc bên trong `<Suspense>`.
- [ ] Logic form được tách vào custom hook (`use-<action>.tsx`), không để JSX cồng kềnh.
- [ ] Xử lý lỗi mutation qua `useErrorToast()`, thông báo thành công qua `useToast()`.
- [ ] Đã khai báo TypeScript types đầy đủ trong `types/` hoặc `schemas/`.

### Bước 2: Review Backend (Node.js & Express)
- [ ] Controller không chứa logic nghiệp vụ hay câu truy vấn Prisma trực tiếp.
- [ ] Mọi input request đều được validate bằng middleware `validateData(schema)`.
- [ ] Service ném lỗi bằng `ApiError` với HTTP status code phù hợp.
- [ ] Repository sử dụng select mask (`userAuthSelect`, etc.) loại trừ trường nhạy cảm.
- [ ] Mọi relative import có đuôi `.js` đúng chuẩn ESM.

### Bước 3: Review Database & Prisma
- [ ] Mọi thay đổi schema đều đã có file migration tương ứng.
- [ ] Bảng có `@@map`, cột có `@map` đúng chuẩn snake_case.
- [ ] Các quan hệ đã khai báo `onDelete` rõ ràng (Cascade / Restrict).
- [ ] Sử dụng `prisma.$transaction` cho các thao tác ghi đa bảng.

### Bước 4: Review API Contract & Bảo Mật
- [ ] Response thành công tuân theo format `ApiResponsePayload`: `{ success: true, statusCode, message, data }`.
- [ ] Response thất bại tuân theo format: `{ success: false, statusCode, message, errors }`.
- [ ] Không nhận giá tiền từ Client cho các hành động mua bán, thanh toán.

### Bước 5: Chạy Kiểm Tra Tự Động (Linter & Type Checker)
- Chạy type-check backend:
  ```bash
  cd back-end && npx tsc --noEmit
  ```
- Chạy lint/type-check frontend:
  ```bash
  cd font-end && npm run lint
  ```
- Chỉ bàn giao khi cả hai dự án đều không có lỗi biên dịch (0 errors).

