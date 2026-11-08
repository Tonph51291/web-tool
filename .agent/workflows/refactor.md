# Workflow: Refactor Code Safely

Quy trình chuẩn khi cải tiến cấu trúc mã nguồn mà không làm thay đổi hành vi nghiệp vụ hiện có.

---

## 1. Nguyên Tắc Cốt Lõi Khi Refactor
1. **Behavior Preservation:** Hành vi bên ngoài của API hoặc UI phải được bảo toàn 100%. Không làm thay đổi API contract hoặc luồng tương tác người dùng.
2. **Không refactor trên phạm vi quá rộng:** Refactor từng module hoặc từng tầng cụ thể, kiểm thử ngay sau khi hoàn thành.
3. **Tuân thủ Reference Feature Auth:** Mọi nỗ lực refactor các module cũ (như `tools`, `orders`, `payments` đang để chung file) phải hướng tới cấu trúc chuẩn phân tầng của `auth`.

---

## 2. Quy Trình Thực Hiện

### Bước 1: Khảo Sát Hiện Trạng & Lưu Giữ Hợp Đồng
- Ghi nhận toàn bộ endpoints, inputs, outputs, error cases hiện tại của module cần refactor.
- Đảm bảo hiểu rõ các dependency đang import module này.

### Bước 2: Tách File & Phân Tầng Theo Chuẩn
Ví dụ chuyển từ single-level file sang cấu trúc phân tầng:
1. Tạo thư mục `routes/`, `controllers/`, `services/`, `repositories/`, `validators/`, `types/`.
2. Di chuyển logic truy vấn `prisma` sang `repositories/<module>.repository.ts`.
3. Di chuyển nghiệp vụ sang `services/<module>.service.ts`.
4. Rút gọn controller chỉ còn gọi Service và trả `ApiResponse`.
5. Tạo `index.ts` re-export đầy đủ để không làm gãy các import bên ngoài.

### Bước 3: Xác Minh Tương Thích Ngược
- Kiểm tra lại các file import bên ngoài (ví dụ `src/app.ts`, các test files).
- Chạy TypeScript compiler:
  ```bash
  npx tsc --noEmit
  ```

### Bước 4: Kiểm Thử Hành Vi
- Thực hiện request thử nghiệm đến các endpoint vừa refactor.
- Xác nhận mã HTTP status và JSON response hoàn toàn trùng khớp với trước khi refactor.

