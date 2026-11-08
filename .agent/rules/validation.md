# Validation Rules (Zod & Schema Consistency)

Tài liệu này xác định các quy tắc kiểm tra tính hợp lệ của dữ liệu (Validation) sử dụng **Zod** đồng bộ trên cả Frontend và Backend.

---

## 1. Nguyên Tắc Thống Nhất Validation

1. **Kiểm tra 2 lớp (Two-Layer Validation):**
   - **Lớp 1 (Frontend Client):** Kiểm tra tức thì bằng React Hook Form + Zod Schema trước khi gửi request để mang lại trải nghiệm mượt mà, phản hồi ngay lập tức cho người dùng.
   - **Lớp 2 (Backend Server):** Kiểm tra bắt buộc bằng `validateData(schema)` middleware trước khi dữ liệu chạm vào Controller.
2. **Schema Mirroring:** Quy tắc validation ở Frontend và Backend đối với cùng một form/DTO phải tương đương nhau về mặt logic nghiệp vụ (ví dụ: mật khẩu tối thiểu 6 ký tự, email phải chuẩn format, mã OTP đủ 6 chữ số).

---

## 2. Quy Chuẩn Zod Schema Phía Backend

Vị trí: `back-end/src/modules/<module>/validators/<module>.validation.ts`

### 2.1. Cấu Trúc Khai Báo Schema:
```typescript
import { z } from 'zod';

export const createExampleSchema = z.object({
  email: z.string().trim().email('Địa chỉ email không hợp lệ').toLowerCase(),
  name: z.string().trim().min(2, 'Tên người dùng phải có ít nhất 2 ký tự').max(50),
  password: z
    .string()
    .min(6, 'Mật khẩu phải chứa ít nhất 6 ký tự')
    .max(100, 'Mật khẩu quá dài'),
});

// Luôn export inferred TypeScript type
export type CreateExampleInput = z.infer<typeof createExampleSchema>;
```

### 2.2. Composite Schema (Body, Params, Query)
Khi endpoint cần validate đồng thời URL params hoặc query string:
```typescript
export const getByIdSchema = {
  params: z.object({
    id: z.string().uuid('ID không đúng định dạng UUID'),
  }),
};
```
Middleware `validateData(schema)` sẽ tự động parse và gán lại `req.params`, `req.query`, `req.body`.

### 2.3. Quy Chuẩn Kiểu Dữ Liệu Phổ Biến:
- **Email:** `z.string().trim().email('...').toLowerCase()`
- **Mã OTP:** `z.string().trim().length(6, 'Mã OTP phải bao gồm đúng 6 chữ số').regex(/^\d{6}$/, 'Mã OTP chỉ được chứa chữ số')`
- **Mã UUID:** `z.string().uuid('ID không hợp lệ')`
- **Giá tiền:** `z.number().int('Giá tiền phải là số nguyên').nonnegative('Giá tiền không thể âm')`
- **Số điện thoại:** `z.string().trim().regex(/^(0|\+84)[3|5|7|8|9][0-9]{8}$/, 'Số điện thoại không hợp lệ')`

---

## 3. Quy Chuẩn Zod Schema Phía Frontend

Vị trí: `font-end/src/feature/<group>/<feature>/schemas/<feature>.schema.ts`

### 3.1. Cấu Trúc Khai Báo Schema:
```typescript
import * as z from "zod";

export const exampleFormSchema = z.object({
  name: z.string().trim().min(2, "Họ và tên tối thiểu 2 ký tự"),
  email: z.string().trim().email("Địa chỉ email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

export type ExampleFormValues = z.infer<typeof exampleFormSchema>;
```

### 3.2. Tích Hợp Vào React Hook Form:
```typescript
const form = useForm<ExampleFormValues>({
  resolver: zodResolver(exampleFormSchema),
  defaultValues: {
    name: "",
    email: "",
    password: "",
  },
});
```

---

## 4. Chuyển Đổi Lỗi Validation Ra JSON

Khi Zod validation thất bại tại Backend, `validate.middleware.ts` tự động định dạng danh sách lỗi:

```typescript
const errorMessages = error.errors.map((err) => ({
  field: err.path.join('.'),
  message: err.message,
}));
return next(ApiError.badRequest('Dữ liệu yêu cầu không hợp lệ', errorMessages));
```

Tại Frontend, `getMessageError()` đọc trường `errors[0].message` và hiển thị thông báo toast cụ thể đến người dùng.

