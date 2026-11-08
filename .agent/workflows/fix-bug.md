# Workflow: Fix Bug (Root Cause Analysis & Remediation)

Quy trình chuẩn để tiếp nhận, phân tích nguyên nhân gốc rễ và sửa lỗi phần mềm.

---

## Các Bước Thực Hiện

### Bước 1: Thu Thập & Tái Hiện Lỗi (Reproduce & Isolate)
1. Xác định triệu chứng lỗi:
   - Thông báo lỗi trên màn hình hoặc Toast?
   - Mã HTTP status (400, 401, 403, 404, 500)?
   - Log lỗi trong terminal backend (`[Unhandled Server Error]` hoặc Prisma error)?
2. Xác định phạm vi lỗi nằm ở đâu:
   - Client Component (state, form, event)?
   - API Client (URL sai, header thiếu token)?
   - Express Route / Middleware (rate limiter chặn, validation fail)?
   - Service / Business Logic (tính toán sai, so khớp mật khẩu fail)?
   - Database / Prisma (vi phạm unique constraint, thiếu relation, query sai)?

### Bước 2: Phân Tích Nguyên Nhân Gốc Rễ (Root Cause Analysis - RCA)
- Đọc kỹ stack trace và file log.
- Không sửa lỗi theo kiểu "thử và sai" (trial-and-error) hoặc thêm `any` bừa bãi.
- Tìm điểm khởi phát của dữ liệu bất thường.

### Bước 3: Đề Xuất & Thực Hiện Bản Sửa (Fix Implementation)
- Sửa đúng tầng chịu trách nhiệm:
  - Nếu dữ liệu gửi lên sai định dạng -> Sửa Validator hoặc Form.
  - Nếu câu truy vấn thiếu trường -> Sửa Repository Select Mask.
  - Nếu logic điều kiện sai -> Sửa Service.
- Giữ nguyên toàn bộ logic không liên quan.
- Không làm ảnh hưởng đến các API hoặc Feature khác.

### Bước 4: Kiểm Tra Tác Động Phụ (Regression Testing)
- Kiểm tra các luồng liên quan đến module vừa sửa.
- Chạy type check:
  - `cd back-end && npx tsc --noEmit`
  - `cd font-end && npm run lint`

### Bước 5: Báo Cáo Giải Thích
- Giải thích nguyên nhân gốc rễ ngắn gọn cho người dùng.
- Trình bày giải pháp đã thực hiện và vị trí file đã sửa.

