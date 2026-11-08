# Backend Node.js & Express Standards

Quy chuẩn này được đúc kết từ việc phân tích Feature `auth` thực tế tại `back-end/` và là bắt buộc cho mọi API/Module Backend tương lai.

---

## 1. Môi Trường & Công Nghệ

- **Runtime:** Node.js 20+
- **Module System:** ECMAScript Modules (`"type": "module"` trong `package.json`). Mọi import file cục bộ bắt buộc có đuôi `.js` (ví dụ: `import { prisma } from '../config/database.js';`).
- **Framework:** Express 4.21.2
- **Compiler/Runner:** TypeScript 5, `tsx` cho development và `tsc` cho build.
- **ORM:** Prisma 5.22.0 với PostgreSQL.

---

## 2. Kiến Trúc Modular Monolith Phân Tầng

Mỗi nghiệp vụ Backend nằm trong `src/modules/<module_name>/` và bắt buộc phân chia theo các tầng trách nhiệm sau (tham chiếu từ Module `auth`):

```text
src/modules/<module_name>/
├── routes/
│   └── <module_name>.routes.ts       # Định nghĩa router, route-level middlewares
├── controllers/
│   └── <module_name>.controller.ts   # Nhận req, trích xuất dữ liệu, gọi service, trả response
├── services/
│   ├── <module_name>.service.ts      # Nghiệp vụ lõi (Business Logic orchestration)
│   └── specialized-service.ts        # (Tùy chọn) Nghiệp vụ chuyên biệt (ví dụ OTP, OAuth)
├── repositories/
│   └── <module_name>.repository.ts   # Thao tác trực tiếp với Database qua Prisma
├── validators/
│   └── <module_name>.validation.ts   # Định nghĩa Zod schemas & types
├── helpers/
│   └── <module_name>.helper.ts       # Hàm phụ trợ nghiệp vụ (hash, format, calculate)
├── types/
│   └── <module_name>.types.ts        # Interface DTOs, Payload, Service Return types
├── <module_name>.routes.ts           # Re-export routes cho app.ts
└── index.ts                          # Public exports cho module
```

---

## 3. Quy Tắc Chi Tiết Từng Tầng

### 3.1. Routes (`routes/<module>.routes.ts`)
- Định nghĩa router bằng `Router()`.
- Gắn middleware theo thứ tự:
  1. Rate limiter (nếu có, ví dụ `authLimiter`).
  2. Xác thực (`authenticate`).
  3. Phân quyền (`authorize('ADMIN')`).
  4. Validator (`validateData(schema)`).
  5. Controller method.
- **Cấm:** Viết logic xử lý nghiệp vụ hoặc callback function vô danh trực tiếp trong routes.

### 3.2. Controllers (`controllers/<module>.controller.ts`)
- Sử dụng static methods trong class hoặc export functions.
- Trách nhiệm duy nhất:
  - Trích xuất dữ liệu từ `req.body`, `req.params`, `req.query`, hoặc `req.user`.
  - Gọi Service tương ứng.
  - Thiết lập Cookie nếu cần (ví dụ `setAuthCookie(res, token)`).
  - Trả về phản hồi chuẩn bằng `ApiResponse.success(res, result)` hoặc `ApiResponse.created(res, result)`.
  - Bọc trong `try...catch` và luôn chuyển tiếp lỗi qua `next(error)`.
- **Cấm:** Viết câu truy vấn `prisma.*` trực tiếp trong Controller.

### 3.3. Services (`services/<module>.service.ts`)
- Là trái tim của ứng dụng, chứa toàn bộ Business Logic.
- Gọi các methods từ Repository để đọc/ghi dữ liệu.
- Kiểm tra tính hợp lệ nghiệp vụ: Nếu không đạt, ném `ApiError` tương ứng (`ApiError.badRequest`, `ApiError.conflict`, `ApiError.unauthorized`, `ApiError.forbidden`, `ApiError.notFound`).
- Cấp phát Token hoặc các tác vụ mã hóa, gửi email, logging.
- **Cấm:** Nhận trực tiếp đối tượng `req` hoặc `res` của Express. Service chỉ nhận input dạng plain data object và trả về plain data hoặc Promise.

### 3.4. Repositories (`repositories/<module>.repository.ts`)
- Chịu trách nhiệm tương tác duy nhất với Prisma Client (`prisma`).
- Sử dụng Projection Select Masks (như `userAuthSelect`, `userProfileSelect`) để **không bao giờ trả về trường nhạy cảm** (password hash, mã OTP nội bộ) ra các tầng trên.
- Đóng gói các thao tác ghi đa bảng vào `prisma.$transaction`.
- Không chứa logic nghiệp vụ phức tạp của Controller hay Service.

### 3.5. Validators (`validators/<module>.validation.ts`)
- Định nghĩa schemas bằng thư viện `zod`.
- Tự động export types bằng `z.infer<typeof schema>`.
- Mọi chuỗi email bắt buộc `.trim().toLowerCase().email()`.
- Mọi chuỗi text cần có `.trim()` và ràng buộc min/max độ dài phù hợp.

### 3.6. Helpers (`helpers/<module>.helper.ts`)
- Tập hợp các pure functions hoặc static helper methods dùng riêng cho module (ví dụ: băm mật khẩu `bcrypt.hash`, so sánh chuỗi băm, tính toán logic đơn lẻ).

---

## 4. Xác Thực & Phân Quyền (Auth & RBAC)

Hệ thống hỗ trợ 2 cơ chế truyền Token song song:
1. Header `Authorization: Bearer <jwt_token>` (dành cho API client, mobile app).
2. HTTP-only Cookie `access_token` (dành cho trình duyệt web, chống XSS).

### 4.1. Middleware `authenticate` (`src/middlewares/auth.middleware.ts`)
- Kiểm tra Token từ Header hoặc Cookie.
- Giải mã và xác thực chữ ký JWT bằng `verifyToken<AuthUserPayload>()`.
- **Xác thực lại trong Database:** Kiểm tra xem người dùng có còn tồn tại trên hệ thống hay không:
  ```typescript
  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: { id: true, email: true, role: true },
  });
  ```
- Gán thông tin đã xác thực vào `req.user`.

### 4.2. Middleware `authorize(...allowedRoles: Role[])`
- Kiểm tra vai trò của người dùng:
  ```typescript
  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden('Bạn không có quyền thực hiện hành động này'));
  }
  ```
- Các vai trò định nghĩa trong enum: `Role.USER`, `Role.ADMIN`.

