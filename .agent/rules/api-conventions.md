# API Conventions & Contracts

Tài liệu này xác định hợp đồng giao tiếp (API Contract) chuẩn giữa Frontend Next.js và Backend Express.

---

## 1. Định Tuyến & URL Base

- **Base URL:** `/api/v1`
- **Tài nguyên (Resources):** Danh từ số nhiều, chữ thường, gạch nối khi nhiều từ (kebab-case):
  - `/api/v1/auth`
  - `/api/v1/tools`
  - `/api/v1/orders`
  - `/api/v1/payments`

---

## 2. Chuẩn Phản Hồi Thành Công (Success Response Format)

Mọi endpoint khi xử lý thành công đều trả về JSON có cấu trúc thống nhất:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Thông điệp thành công mô tả hành động",
  "data": { ... }
}
```

### Các HTTP Status Code Thành Công:
- `200 OK`: Áp dụng cho các thao tác đọc (`GET`), cập nhật (`PUT`/`PATCH`), hoặc các tác vụ POST không tạo ra tài nguyên mới (`POST /auth/login`, `POST /auth/logout`).
- `201 Created`: Áp dụng cho các thao tác tạo mới tài nguyên (`POST /auth/register`, `POST /orders`, `POST /tools`).

### Định nghĩa TypeScript đồng bộ:
- **Backend:** `ApiResponsePayload<T>` (`src/utils/apiResponse.ts`)
- **Frontend:** `ApiResponse<T>` (`src/types/api.types.ts`) hoặc `ResponseDataSuccessType<T>` (`src/lib/types.ts`).

---

## 3. Chuẩn Phản Hồi Lỗi (Error Response Format)

Khi xảy ra lỗi (Validation, xác thực, nghiệp vụ hoặc hệ thống), Backend luôn phản hồi theo cấu trúc:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Dữ liệu yêu cầu không hợp lệ",
  "errors": [
    {
      "field": "email",
      "message": "Địa chỉ email không hợp lệ"
    }
  ]
}
```

### Các HTTP Status Code Lỗi Thường Gặp:
- `400 Bad Request`: Dữ liệu đầu vào sai định dạng, thiếu trường, hoặc vi phạm validation logic nghiệp vụ.
- `401 Unauthorized`: Không có token, token hết hạn, hoặc chữ ký token không hợp lệ.
- `403 Forbidden`: Người dùng đã đăng nhập nhưng không có vai trò phù hợp (ví dụ Role USER cố truy cập API của ADMIN).
- `404 Not Found`: Không tìm thấy bản ghi theo ID hoặc URL không tồn tại.
- `409 Conflict`: Dữ liệu bị trùng lặp trường unique (email đã đăng ký, mã orderCode đã tồn tại).
- `429 Too Many Requests`: Vượt quá số lần gọi cho phép của Rate Limiter.
- `500 Internal Server Error`: Lỗi phát sinh ngoài dự kiến từ máy chủ.

---

## 4. Cơ Chế Xác Thực & Headers

1. **Authentication Header:**
   ```http
   Authorization: Bearer <jwt_access_token>
   ```
2. **HTTP-only Cookie:**
   ```http
   Set-Cookie: access_token=<jwt_access_token>; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800
   ```
3. **CORS Headers:**
   - Được backend thiết lập cho phép origin `FRONTEND_URL` (`http://localhost:3000`).
   - `credentials: true` được kích hoạt bắt buộc ở cả Backend (cors middleware) và Frontend (`withCredentials: true` trong Axios).

---

## 5. Quy Chuẩn Xử Lý Lỗi Phía Frontend

Frontend sử dụng hàm trợ giúp `getMessageError(err, t)` tại `src/lib/utils.ts` để đọc thông báo lỗi từ Backend:

1. Ưu tiên kiểm tra mảng validation: `err.response?.data?.errors[0].message`.
2. Kiểm tra thông điệp phản hồi: `err.response?.data?.message`.
3. Kiểm tra thông điệp từ Axios: `err.message`.
4. Fallback thông điệp mặc định qua i18n: `t("common_error.unknown_error")`.

