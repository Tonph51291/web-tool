# Code Structure & File Conventions

Tài liệu này định nghĩa cấu trúc file, quy ước đặt tên và phong cách viết mã (code styling) cho toàn dự án.

---

## 1. Quy Ước Đặt Tên (Naming Conventions)

### 1.1. Thư mục và Tệp tin:
- **Frontend App Router:** Thư mục dùng `kebab-case` hoặc route groups `(store)`. Tệp tin chuẩn Next.js: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`.
- **Frontend Components:** Đặt tên theo `PascalCase.tsx` (ví dụ: `LoginForm.tsx`, `GoogleAuthButton.tsx`, `OtpInput.tsx`).
- **Frontend Hooks:** Đặt tên tiền tố `use-` theo `kebab-case.tsx` hoặc `use<Name>.ts` (ví dụ: `use-login.tsx`, `use-register.tsx`, `use-mutation.tsx`).
- **Backend Modules:** Thư mục dùng `kebab-case` ở số nhiều hoặc chức năng (`auth`, `tools`, `orders`, `payments`).
- **Backend Files:** Đặt tên theo tiền tố chức năng + vai trò:
  - `<module>.routes.ts`
  - `<module>.controller.ts`
  - `<module>.service.ts`
  - `<module>.repository.ts`
  - `<module>.validation.ts`
  - `<module>.helper.ts`
  - `<module>.types.ts`

### 1.2. Biến, Hàm, Lớp và Kiểu:
- **Classes:** `PascalCase` (ví dụ: `AuthController`, `AuthService`, `AuthRepository`, `AuthHelper`, `ApiResponse`, `ApiError`).
- **Functions & Methods:** `camelCase` (ví dụ: `verifyRegisterOTP`, `signToken`, `formatVND`).
- **Interfaces & Types:** `PascalCase` (ví dụ: `User`, `AuthResponseData`, `RegisterInput`). Không cần tiền tố `I` trừ khi có quy ước riêng trong file dùng chung.
- **Enums:** `PascalCase` cho tên enum, `UPPER_SNAKE_CASE` cho các giá trị bên trong (ví dụ: `Role.ADMIN`, `OrderStatus.PENDING_PAYMENT`).
- **Constants:** `UPPER_SNAKE_CASE` (ví dụ: `TOKEN_KEY`, `MAX_FILE_SIZE_MB`).

---

## 2. Thứ Tự Import (Import Ordering)

Để giữ mã nguồn sạch sẽ, tuân thủ thứ tự import từ ngoài vào trong:

```typescript
// 1. Core / Third-party libraries
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// 2. Internal Aliases (@/... hoặc config/utils)
import { apiClient } from "@/lib/axios";
import { useToast } from "@/hooks/use-toast";

// 3. Local relative imports trong cùng feature/module
import { authService } from "../services/auth.service";
import { loginSchema, LoginFormValues } from "../schemas/auth.schema";
import { GoogleAuthButton } from "./GoogleAuthButton";

// 4. Types / Interfaces
import type { Metadata } from "next";
import type { User, LoginDto } from "@/types/auth.types";
```

*Lưu ý đối với Backend ESM:* Bắt buộc đuôi `.js` trong mọi relative import (ví dụ `import { env } from './config/env.js';`).

---

## 3. Phong Cách Export (Export Conventions)

- **Named Exports:** Ưu tiên sử dụng Named Export (`export const ...`, `export class ...`) để tối ưu hóa tính năng auto-import và refactoring an toàn trong IDE.
- **Default Exports:** Chỉ sử dụng default export cho `page.tsx`, `layout.tsx` (bắt buộc theo Next.js App Router) hoặc store hooks (`export default useAuthStore`).
- **Public Barrel Exports (`index.ts`):** Mỗi thư mục feature hoặc module phải có một file `index.ts` đóng gói và re-export các thành phần công khai, giúp các tầng khác import gọn gàng:
  ```typescript
  // font-end/src/feature/auth/index.ts
  export * from "./services/auth.service";
  export * from "./schemas/auth.schema";
  export * from "./components/LoginForm";
  export * from "./components/RegisterForm";
  export * from "./hooks";
  ```

