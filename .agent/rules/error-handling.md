# Error Handling Standards

Tài liệu này xác định các quy tắc xử lý lỗi tập trung, an toàn và đồng nhất trên toàn hệ thống.

---

## 1. Triết Lý Xử Lý Lỗi

1. **Không che giấu lỗi trong im lặng (No Silent Failures):** Mọi lỗi phải được ghi log hoặc đẩy qua handler.
2. **Không để lộ chi tiết nội bộ ra Client (No Leakage):** Tuyệt đối không trả về stack trace, câu truy vấn SQL, tên bảng CSDL hoặc lỗi hệ thống nguyên bản cho Client trong môi trường `production`.
3. **Phân loại lỗi rõ ràng:**
   - Lỗi do người dùng / dữ liệu đầu vào (Client Error - 4xx): Trả về thông báo thân thiện, dễ hiểu bằng tiếng Việt.
   - Lỗi do hạ tầng / cơ sở dữ liệu / server (Server Error - 500): Ghi log chi tiết trên Server (`console.error`), trả về thông báo chung `Đã có lỗi xảy ra từ máy chủ, vui lòng liên hệ ban quản trị`.

---

## 2. Xử Lý Lỗi Phía Backend (Express)

### 2.1. Lớp Đối Tượng Lỗi `ApiError` (`src/utils/apiError.ts`)
Khi Service hoặc Middleware phát hiện lỗi nghiệp vụ, bắt buộc ném instance của `ApiError`:

```typescript
import { ApiError } from '../../../utils/apiError.js';

// BadRequest 400
throw ApiError.badRequest('Mã OTP không chính xác. Bạn còn 2 lần thử');

// Unauthorized 401
throw ApiError.unauthorized('Email hoặc mật khẩu không chính xác');

// Forbidden 403
throw ApiError.forbidden('Bạn không có quyền thực hiện hành động này');

// NotFound 404
throw ApiError.notFound('Không tìm thấy thông tin tài khoản');

// Conflict 409
throw ApiError.conflict('Email này đã được đăng ký trong hệ thống');

// Internal Server Error 500
throw ApiError.internal('Hệ thống chưa cấu hình GOOGLE_CLIENT_ID');
```

### 2.2. Luồng Bắt Lỗi Tại Controller
Mọi method của Controller bắt buộc bọc trong khối `try...catch` và chuyển tiếp qua `next(error)`:

```typescript
static async myAction(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await MyService.doSomething(req.body);
    return ApiResponse.success(res, result);
  } catch (error) {
    next(error);
  }
}
```

### 2.3. Bộ Xử Lý Lỗi Tập Trung (`src/middlewares/error.middleware.ts`)
Trung tâm điều phối lỗi `errorHandler` xử lý theo thứ tự ưu tiên:
1. `ApiError`: Trả về `ApiResponse.error(res, err.message, err.statusCode, err.errors)`.
2. `ZodError`: Bóc tách mảng `{ field, message }` và trả về mã `400`.
3. `multer.MulterError`: Bắt lỗi vượt quá dung lượng tệp tin (`LIMIT_FILE_SIZE`).
4. `Prisma.PrismaClientKnownRequestError`:
   - Mã `P2002`: Bắt lỗi trùng lặp ràng buộc Unique -> Trả về mã `409 Conflict`.
   - Mã `P2025`: Bắt lỗi bản ghi không tồn tại -> Trả về mã `404 Not Found`.
5. `Unhandled Errors (500)`: In stack trace ra console backend, ẩn chi tiết với môi trường production.

---

## 3. Xử Lý Lỗi Phía Frontend (Next.js)

### 3.1. Hook Toàn Cục `useErrorToast()` (`src/hooks/use-error-toast.ts`)
Mọi mutation onError trong TanStack Query đều sử dụng `useErrorToast`:

```typescript
const handleError = useErrorToast();

mutate(data, {
  onError: (err) => {
    handleError(err);
  },
});
```

### 3.2. Cơ Chế Bóc Tách Lỗi Của `getMessageError` (`src/lib/utils.ts`):
1. Đọc mảng validation từ `err.response?.data?.errors[0].message`.
2. Đọc chuỗi thông báo từ `err.response?.data?.message`.
3. Đọc chuỗi từ `err.message` (mất mạng, timeout, v.v.).
4. Fallback thông báo mặc định thân thiện.

### 3.3. Response Interceptor 401 (`src/lib/axios.ts`):
Tự động xóa token và điều hướng về trang `/login?redirect=...` khi nhận HTTP status 401.

