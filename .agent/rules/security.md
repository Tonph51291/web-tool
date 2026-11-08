# Security Guidelines & Zero-Trust Standards

Tài liệu này xác định các quy chuẩn an ninh bảo mật bắt buộc đối với toàn bộ hệ thống bán phần mềm AutoTool.dev.

---

## 1. Zero-Trust Client Pricing (Bảo Vệ Doanh Thu & Giá Bán)

1. **Tuyệt đối không tin cậy giá tiền gửi từ Frontend:**
   - Client có thể can thiệp payload HTTP request thông qua Postman, DevTools hoặc BurpSuite.
   - Do đó, trong request tạo đơn hàng (`POST /orders`), Client chỉ được phép gửi `toolId`, `packageId`, `quantity`.
2. **Tính toán giá strictly tại Backend:**
   - Backend truy vấn trực tiếp bảng `tool_packages` trong database để lấy `price`.
   - Tính tổng tiền: `lineTotal = package.price * quantity`.
   - Lưu vào cơ sở dữ liệu với giá do Backend xác thực.

---

## 2. Lưu Trữ & Quản Lý Mật Khẩu (Password Hashing)

- Mật khẩu bắt buộc được băm bằng `bcryptjs` với hệ số làm chậm muối (salt rounds) là `10`:
  ```typescript
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  ```
- Không bao giờ lưu mật khẩu dưới dạng văn bản thô (plain-text), kể cả trong bảng tạm `email_verifications`.
- Không bao giờ trả về trường `password` ra ngoài controller/service.

---

## 3. Quản Lý Token & Phiên Làm Việc (JWT & Cookies)

- **JWT Signing:** Token ký bằng khóa bí mật `JWT_SECRET` với thời hạn cấu hình trong `JWT_EXPIRES_IN` (mặc định 7 ngày).
- **Cookie Security:**
  - `httpOnly: true`: Ngăn JavaScript phía client (XSS) đọc trộm cookie.
  - `secure: env.NODE_ENV === 'production'`: Bắt buộc HTTPS khi deploy production.
  - `sameSite: 'lax'`: Ngăn chặn tấn công CSRF phổ biến.
  - `maxAge: 7 * 24 * 60 * 60 * 1000`: Hết hạn sau 7 ngày.

---

## 4. Chống Tấn Công Dò Quét & Brute-Force (Rate Limiting & Anti-Brute)

1. **Global Rate Limiter (`src/middlewares/rateLimiter.ts`):**
   - Giới hạn 100 requests / 15 phút trên mỗi địa chỉ IP áp dụng cho toàn bộ API routes.
2. **Auth Rate Limiter (`authLimiter`):**
   - Giới hạn 10 requests / 15 phút trên các endpoint nhạy cảm (`/login`, `/register`, `/send-register-otp`).
3. **OTP Rate Limit & Brute-Force Defense (Học từ `otp-auth.service.ts`):**
   - **Cooldown:** Tối thiểu 60 giây giữa 2 lần bấm gửi lại mã OTP.
   - **Max Attempts:** Tối đa 5 lần nhập sai mã OTP. Nếu vượt quá 5 lần, bản ghi OTP tự động bị xóa và người dùng phải yêu cầu mã mới.
   - **Expiry:** Mã OTP chỉ có hiệu lực trong 5 phút.

---

## 5. Phòng Chống Tấn Công Phổ Biến

- **XSS & Clickjacking:** Sử dụng `helmet` thiết lập các tiêu đề bảo mật HTTP (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`).
- **CORS Protection:** Chỉ cấp phép truy cập cho domain Frontend cấu hình trong `FRONTEND_URL` và `http://localhost:3000`.
- **Payload Size Limiting:** Giới hạn body request `express.json({ limit: '1mb' })` để chống DoS tràn bộ nhớ.

