# General Coding Standards & AI Agent Guidelines

Tài liệu này xác định các nguyên tắc phổ quát bắt buộc mọi AI Agent phải tuân thủ khi phân tích, thiết kế, triển khai hoặc kiểm thử mã nguồn trong dự án **AutoTool.dev** (Sàn Thương Mại Điện Tử Bán Tool Đóng Gói).

---

## 1. Bản Đồ Tổng Thể Kiến Trúc Dự Án

Dự án được cấu trúc thành 2 hệ thống độc lập giao tiếp qua REST API:

```text
web-ban-tool/
├── back-end/               # Node.js (Express ESM) + TypeScript + Prisma + PostgreSQL
│   ├── prisma/             # Schema & Seed data
│   └── src/
│       ├── @types/         # Express declaration merging (req.user)
│       ├── config/         # Database client, Env configuration
│       ├── constants/      # Roles, OrderStatus, System constants
│       ├── middlewares/    # Auth, Validation, Error Handler, Rate Limiter, Upload
│       ├── modules/        # Modular Monolith (auth, tools, orders, payments)
│       └── utils/          # ApiResponse, ApiError, JWT, Email, FileUpload
│
├── font-end/               # Next.js 14 App Router + TypeScript + Tailwind CSS + Zustand
│   ├── public/             # Static assets
│   └── src/
│       ├── app/            # App Router (Pages, Layouts, Server boundary)
│       ├── components/     # UI design system & shared widgets
│       ├── context/        # Legacy Contexts (nếu có)
│       ├── feature/        # Feature-based Architecture (auth, customer, admin)
│       ├── hooks/          # Global hooks (useToast, useErrorToast)
│       ├── i18n/           # Multi-language dictionary (vi, en)
│       ├── lib/            # Axios instance, Providers, Storage, Utils, Constants
│       └── types/          # Global API & Domain TypeScript definitions
│
└── .agent/                 # Toàn bộ AI Agent Rules, Workflows, Checklists & Skills
```

---

## 2. Nguyên Tắc Cốt Lõi (Non-Negotiable Core Rules)

1. **Tuân thủ hiện trạng (No Arbitrary Changes):**
   - Không tự ý thay đổi kiến trúc thư mục, cài đặt thêm thư viện NPM không cần thiết hoặc viết lại các module đã ổn định.
   - Luôn sử dụng Feature `auth` làm tiêu chuẩn quy chiếu (Reference Pattern).

2. **Zero-Trust Client Data:**
   - Dữ liệu từ Client (Frontend) gửi lên Backend luôn được coi là không an toàn.
   - Giá tiền, quyền hạn, trạng thái đơn hàng bắt buộc phải được tính toán và kiểm tra tại Backend qua Database, tuyệt đối không nhận trực tiếp giá tiền từ Client.

3. **Tính nhất quán về kiểu dữ liệu (Strict TypeScript):**
   - 100% mã nguồn viết bằng TypeScript có kiểu rõ ràng.
   - Cấm sử dụng `any` trừ trường hợp bắt buộc (ví dụ `err: unknown` sau đó type guard sang Error/AxiosError).
   - Tái sử dụng Zod schema để suy luận type (`z.infer<typeof schema>`).

4. **Bảo mật và biến môi trường:**
   - Tuyệt đối không hardcode credentials, secrets, private keys, database URLs hoặc API tokens trong mã nguồn.
   - Frontend chỉ truy cập các biến có prefix `NEXT_PUBLIC_` (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`).
   - Backend validate toàn bộ biến môi trường khi khởi động thông qua `src/config/env.ts`.

5. **Tránh Deadlock và Race Condition:**
   - Mọi thao tác ghi dữ liệu liên quan từ 2 bảng trở lên (hoặc đọc-ghi logic phụ thuộc lẫn nhau) bắt buộc sử dụng `prisma.$transaction`.

6. **Giữ gìn Comment và Documentation:**
   - Không xóa comments giải thích nghiệp vụ sẵn có trừ khi người dùng yêu cầu trực tiếp.

