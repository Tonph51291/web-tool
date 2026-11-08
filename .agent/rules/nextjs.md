# Next.js App Router Standards (Frontend)

Quy chuẩn này được đúc kết từ việc phân tích Feature `auth` thực tế tại `font-end/` và là bắt buộc cho mọi Feature tương lai.

---

## 1. Cấu Trúc App Router & Phân Định Trách Nhiệm

Hệ thống Frontend áp dụng kết hợp **Next.js 14 App Router** và **Feature-based Architecture**:

```text
font-end/src/
├── app/                            # ROUTING LAYER ONLY
│   ├── (store)/                    # Route Group dành cho khách hàng
│   │   ├── layout.tsx              # Store Layout (Header, Footer chung)
│   │   └── tools/                  # Trang danh sách tools
│   ├── admin/                      # Route Group dành cho Quản trị viên
│   │   ├── layout.tsx              # Admin Shell (Sidebar, Top Omnibar)
│   │   └── ...
│   ├── login/                      # Trang Đăng nhập (/login)
│   │   └── page.tsx                # Server Component (Metadata + Suspense)
│   ├── register/                   # Trang Đăng ký (/register)
│   │   └── page.tsx                # Server Component (Metadata + Suspense)
│   └── layout.tsx                  # Root Layout (Fonts, Providers, Toaster)
│
└── feature/                        # BUSINESS & UI LOGIC LAYER
    ├── auth/                       # Reference Feature chuẩn
    ├── customer/                   # Feature khách hàng (catalog, checkout, etc.)
    └── admin/                      # Feature quản trị (dashboard, orders, tools, etc.)
```

---

## 2. Quy Tắc Server Component vs Client Component

### 2.1. File `page.tsx` và `layout.tsx` (Mặc định là Server Component)
- **Nhiệm vụ:**
  1. Khai báo SEO Metadata tĩnh hoặc động (`export const metadata: Metadata`).
  2. Bọc Client Component trong `<Suspense fallback={<LoadingUI />}>` để tối ưu Streaming SSR.
  3. Tuyệt đối **không** đánh dấu `"use client"` ở cấp độ `page.tsx` nếu không bắt buộc.
  4. Không gọi API trực tiếp trong `page.tsx` nếu logic đó cần xử lý tương tác của người dùng.

*Ví dụ chuẩn từ `src/app/login/page.tsx`:*
```tsx
import { LoginForm } from "@/feature/auth";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Đăng nhập | AutoTool.dev",
  description: "Đăng nhập để xem License Key và quản lý đơn hàng",
};

export default function LoginPage() {
  return (
    <main className="relative z-10 flex-grow flex items-center justify-center px-4 py-8">
      {/* Bắt buộc dùng Suspense khi component con sử dụng useSearchParams */}
      <Suspense fallback={<div className="text-slate-400 text-sm">Đang tải biểu mẫu...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
```

### 2.2. Client Components (`"use client"`)
- Chỉ sử dụng `"use client"` khi component:
  - Cần lắng nghe sự kiện (`onClick`, `onChange`, `onSubmit`).
  - Sử dụng React Hooks (`useState`, `useEffect`, `useCallback`, `useRef`).
  - Sử dụng Hooks từ router hoặc library (`useRouter`, `useSearchParams`, `useForm`, `useMutation`).
  - Truy cập Web APIs (`window`, `localStorage`, `Cookies`).

---

## 3. Cấu Trúc Chuẩn của Một Feature Folder

Mọi Feature trong `src/feature/<group>/<feature_name>` phải tuân thủ layout thư mục chuẩn:

```text
feature/<feature_name>/
├── components/           # UI components phân rã nhỏ (Form, Table, Modal, Card)
├── hooks/                # Custom hooks (form controller, orchestration, queries/mutations)
│   ├── use-mutation.tsx  # TanStack Query mutations (POST, PUT, DELETE)
│   ├── use-query.tsx     # TanStack Query queries (GET)
│   └── use-<action>.tsx  # Controller hook gắn React Hook Form với Mutation
├── services/             # Axios API calls
│   └── <feature>.service.ts
├── schemas/              # Zod validation schemas
│   └── <feature>.schema.ts
├── store/                # Zustand store (nếu có state toàn cục cho feature)
│   └── <feature>-store.ts
├── const.ts              # Enums / Hằng số nội bộ của feature
└── index.ts              # Public exports ra ngoài app
```

---

## 4. Quản Lý Form & Validation

- Luôn kết hợp **React Hook Form** + **@hookform/resolvers/zod** + **Zod Schema**:
- Tách controller logic ra custom hook (ví dụ: `useLogin`, `useRegister`), không viết hàm `handleSubmit` dài hàng trăm dòng trực tiếp bên trong file JSX/TSX của Component.

*Mẫu chuẩn Hook Form Controller:*
```tsx
"use client";

import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mySchema, MyFormValues } from "../schemas/my.schema";
import { useMyMutation } from "./use-mutation";
import useToast from "@/hooks/use-toast";
import useErrorToast from "@/hooks/use-error-toast";

export const useMyAction = () => {
  const { success } = useToast();
  const handleError = useErrorToast();
  const { mutate, isPending } = useMyMutation();

  const form = useForm<MyFormValues>({
    resolver: zodResolver(mySchema),
    defaultValues: { name: "" },
  });

  const onSubmit = useCallback(
    (values: MyFormValues) => {
      mutate(values, {
        onSuccess: (res) => {
          success({ message: res.message || "Thành công" });
        },
        onError: (err) => {
          handleError(err);
        },
      });
    },
    [handleError, mutate, success]
  );

  return {
    form,
    register: form.register,
    handleSubmit: form.handleSubmit,
    errors: form.formState.errors,
    isSubmitting: isPending,
    onSubmit: form.handleSubmit(onSubmit),
  };
};
```

---

## 5. Tương Tác Dữ Liệu & Server Communication

1. **Axios Client (`src/lib/axios.ts`):**
   - Mọi request đều đi qua `apiClient` có cấu hình sẵn `baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"`.
   - `withCredentials: true` được kích hoạt để tự động gửi HTTP-only Cookie.
   - Request Interceptor tự động gán token `Authorization: Bearer <token>` từ `tokenStorage.get()`.
   - Response Interceptor xử lý lỗi `401 Unauthorized`: Xóa token và redirect về `/login`.

2. **TanStack React Query:**
   - Dùng `useQuery` cho thao tác đọc dữ liệu với cache key phân cấp (ví dụ: `queryKey: ["tools", toolId]`).
   - Dùng `useMutation` cho thao tác tạo mới, cập nhật, xóa.
   - Luôn xử lý phản hồi trong `onSuccess` và đẩy lỗi qua `useErrorToast()`.

---

## 6. Global Toast & Multi-Language (i18n)

- Hiển thị thông báo bằng `useToast()` (`sonner` backend):
  ```tsx
  const { success, error, warning, info } = useToast();
  success({ message: "Thao tác thành công" });
  ```
- Xử lý lỗi tự động bằng `useErrorToast()`:
  - Tự động trích xuất lỗi Zod (`apiErrors[0].message`), thông điệp từ Backend (`err.response.data.message`), hoặc fallback `t("common_error.unknown_error")`.
- Sử dụng `useTranslation()` từ `react-i18next` cho các nhãn giao diện đa ngôn ngữ (`vi`, `en`).

