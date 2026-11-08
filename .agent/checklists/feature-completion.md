# Feature Completion & Definition of Done (DoD)

Checklist tổng thể nghiệm thu tính năng mới trước khi bàn giao cho người dùng.

---

## 1. Định Nghĩa Hoàn Thành (Definition of Done)

Một tính năng chỉ được xem là hoàn thành khi đáp ứng toàn bộ các tiêu chí dưới đây:

### Tiêu Chí Kiến Trúc & Thiết Kế:
- [ ] Dữ liệu CSDL đã được migration qua Prisma và đồng bộ `prisma client`.
- [ ] API tuân thủ đúng định dạng JSON `ApiResponse` và xử lý lỗi tập trung.
- [ ] Backend phân tầng nghiêm ngặt (Route -> Controller -> Service -> Repository).
- [ ] Frontend tuân thủ Feature-based Architecture và App Router.
- [ ] Form sử dụng React Hook Form + Zod, có loading spinner và vô hiệu hóa nút submit khi đang xử lý.
- [ ] Zero-Trust pricing được áp dụng cho mọi thao tác tiền tệ.

### Tiêu Chí Kiểm Tra Mã Nguồn:
- [ ] **Backend Type Check:** `cd back-end && npx tsc --noEmit` thoát với code 0.
- [ ] **Frontend Lint / Type Check:** `cd font-end && npm run lint` thoát với code 0.
- [ ] Không có file tạm, file backup (`.bak`, `.tmp`) hoặc `console.log` rác sót lại.
- [ ] Các biến môi trường mới (nếu có) đã được cập nhật vào `.env.example`.

### Tiêu Chí Báo Cáo Bàn Giao:
- [ ] Mô tả tóm tắt những file đã tạo hoặc cập nhật.
- [ ] Liệt kê danh sách API endpoints mới (Method, Path, Auth requirements).
- [ ] Hướng dẫn ngắn gọn cách kiểm thử tính năng trên giao diện.

