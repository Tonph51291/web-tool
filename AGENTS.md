# AGENTS.md — Master AI Coding Standards & Execution Guide

Chào mừng AI Agent! Đây là tài liệu điều phối trung tâm tối cao cho toàn bộ dự án **AutoTool.dev** (Sàn Thương Mại Điện Tử & Nền Tảng Phân Phối Tool MMO Đóng Gói Sẵn).

Mọi Agent khi thực hiện bất kỳ nhiệm vụ nào trong dự án này **BẮT BUỘC** phải đọc và tuân thủ các chỉ dẫn trong tài liệu này trước khi chỉnh sửa mã nguồn.

---

## 1. Bản Đồ Hệ Thống & Công Nghệ Dự Án

| Thành phần | Công nghệ chủ chốt | Đường dẫn mã nguồn |
| :--- | :--- | :--- |
| **Backend** | Node.js 20+, Express 4.21 (ESM), TypeScript, Prisma 5.22, PostgreSQL | `back-end/` |
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, TanStack Query, Zustand, i18next | `font-end/` *(chú ý tên thư mục)* |
| **Database** | PostgreSQL 15+ (Docker hoặc Hosted), Prisma Schema | `back-end/prisma/schema.prisma` |
| **Agent Hub** | Quy chuẩn, Workflows, Checklists và Skills | `.agent/` |

---

## 2. Reference Feature: `AUTH` — Khuôn Mẫu Chuẩn Toàn Dự Án

Feature `auth` là **Khuôn Mẫu Chuẩn (Reference Implementation)** của dự án. Mọi Feature mới (như `tools`, `orders`, `payments`, `licenses`, `chat`, v.v.) bắt buộc phải mô phỏng cấu trúc, phân tầng và phong cách lập trình của `auth`:

### Backend Module Pattern (`back-end/src/modules/auth/`):
```text
src/modules/<feature>/
├── routes/<feature>.routes.ts       # Router, rateLimiter, authenticate, authorize, validateData
├── controllers/<feature>.controller.ts # Trích xuất params, gọi service, trả ApiResponse.success/created
├── services/<feature>.service.ts    # Business logic, Zero-Trust pricing, throw ApiError
├── repositories/<feature>.repository.ts # Prisma queries, Select masks, Transactions
├── validators/<feature>.validation.ts # Zod schemas, infer types
├── helpers/<feature>.helper.ts      # Helper utilities (hash, calculations)
├── types/<feature>.types.ts         # TypeScript DTOs & Return interfaces
├── <feature>.routes.ts              # Re-export route
└── index.ts                         # Barrel export
```

### Frontend Feature Pattern (`font-end/src/feature/<group>/<feature>/`):
```text
feature/<feature>/
├── components/                      # UI components (Form, Card, Table, Modal)
├── hooks/                           # Custom hooks
│   ├── use-mutation.tsx             # TanStack Query mutations (POST, PUT, DELETE)
│   ├── use-query.tsx                # TanStack Query queries (GET)
│   └── use-<feature>.tsx            # Controller hook gắn React Hook Form với Mutation & Toast
├── services/<feature>.service.ts    # Axios apiClient calls
├── schemas/<feature>.schema.ts      # Zod validation schemas
├── store/<feature>-store.ts         # Zustand store (nếu có state toàn cục)
└── index.ts                         # Public exports
```

---

## 3. Chỉ Mục Quy Chuẩn (Rules Index)

Mọi quy chuẩn chi tiết được lưu trong thư mục `.agent/rules/`. Agent phải đọc file tương ứng trước khi can thiệp vào tầng đó:

1. [General Coding Standards](.agent/rules/general.md): Nguyên tắc cốt lõi, bảo toàn comment, biến môi trường.
2. [Next.js App Router Rules](.agent/rules/nextjs.md): Server Components vs Client Components, Suspense, Form Controller hooks.
3. [Backend Node.js & Express Rules](.agent/rules/backend-nodejs.md): Phân tầng Modular Monolith (Route - Controller - Service - Repository), ESM imports `.js`.
4. [Database & PostgreSQL Rules](.agent/rules/database-postgresql.md): Prisma ORM, migrations, mappings (`@@map`, `@map`), transactions, select masks.
5. [API Conventions & Contracts](.agent/rules/api-conventions.md): Chuẩn JSON `ApiResponse`, HTTP Status Codes, Cookie/Header Auth.
6. [Validation Rules](.agent/rules/validation.md): Kiểm tra 2 lớp bằng Zod Schema trên cả Frontend và Backend.
7. [Error Handling Standards](.agent/rules/error-handling.md): `ApiError`, `errorHandler` tập trung, `useErrorToast()`, `getMessageError()`.
8. [Security & Zero-Trust Rules](.agent/rules/security.md): Zero-Trust client pricing, bcrypt password hashing, JWT HttpOnly cookies, rate limits.
9. [Code Structure & File Conventions](.agent/rules/code-structure.md): Quy ước đặt tên, thứ tự import, export style.

---

## 4. Chỉ Mục Quy Trình Phát Triển (Workflows Index)

Khi nhận một nhiệm vụ cụ thể, Agent thực thi theo đúng các bước trong workflow tương ứng tại `.agent/workflows/`:

- [Tạo Tính Năng Mới (End-to-End)](.agent/workflows/create-feature.md): Quy trình 10 bước từ phân tích yêu cầu, migrate DB, viết backend, viết frontend đến nghiệm thu.
- [Tạo API Endpoint Mới](.agent/workflows/create-api.md): Quy trình Bottom-Up từ Repository -> Service -> Controller -> Route.
- [Thay Đổi CSDL & Migration](.agent/workflows/database-migration.md): Quy trình an toàn khi sửa `schema.prisma` và chạy migrate.
- [Sửa Lỗi (Bug Fix)](.agent/workflows/fix-bug.md): Tái hiện lỗi, phân tích nguyên nhân gốc rễ (RCA) và khắc phục chuẩn xác.
- [Refactor Mã Nguồn](.agent/workflows/refactor.md): Tái cấu trúc module an toàn bảo toàn 100% hành vi nghiệp vụ.
- [Code Review & QA](.agent/workflows/code-review.md): 5 bước tự kiểm tra chất lượng trước khi bàn giao.

---

## 5. Danh Sách Kiểm Tra Chất Lượng (Checklists)

Trước khi xác nhận hoàn thành công việc, Agent phải rà soát qua các checklist tại `.agent/checklists/`:

- [Frontend Checklist](.agent/checklists/frontend-checklist.md)
- [Backend Checklist](.agent/checklists/backend-checklist.md)
- [Feature Completion Definition of Done (DoD)](.agent/checklists/feature-completion.md)

---

## 6. Kỹ Năng Nghiệp Vụ Chuyên Biệt (Skills Available)

Hệ thống có sẵn các skills hỗ trợ các nghiệp vụ đặc thù tại `.agent/skills/`:
- `tool-store-backend-dev`: Tiêu chuẩn chi tiết Backend Modular Monolith.
- `tool-store-frontend-feature-dev`: Tiêu chuẩn chi tiết Frontend Feature Architecture.
- `tool-store-payment-crypto-bank`: Nghiệp vụ chuyển khoản ngân hàng (VietQR) và USDT TRC20 (TxID, bill image).
- `tool-store-ui-design-system`: Quy chuẩn UI/UX Cybernetic Developer Hub (Stitch UI, màu sắc, animation 60fps).
- `tool-store-workflow-checklist`: Kịch bản kiểm thử QA 8 giai đoạn của sàn bán tool.

---

## 7. Hướng Dẫn Cách Agent Thực Hiện Feature Mới Từ Yêu Cầu Người Dùng

Khi người dùng mô tả yêu cầu nghiệp vụ của một Feature mới, AI Agent hãy thực hiện theo đúng 7 bước sau:

1. **Bước 1 — Đọc Yêu Cầu & Tham Chiếu:** Đọc yêu cầu của người dùng, mở `AGENTS.md` và các Rules liên quan.
2. **Bước 2 — Phân Tích Feature Auth:** Lấy module `back-end/src/modules/auth/` và `font-end/src/feature/auth/` làm khuôn mẫu cấu trúc.
3. **Bước 3 — Khảo Sát Database:** Xem `prisma/schema.prisma`. Nếu cần thêm bảng/cột mới, thực hiện theo [Database Migration Workflow](.agent/workflows/database-migration.md).
4. **Bước 4 — Phát Triển Backend:** Triển khai theo thứ tự Repository -> Service -> Controller -> Route. Áp dụng Zero-Trust pricing nếu có thanh toán.
5. **Bước 5 — Phát Triển Frontend:** Tạo feature trong `font-end/src/feature/` gồm schemas, services, hooks (use-mutation, use-query, controller hook), components và mount vào `src/app/` với `<Suspense>`.
6. **Bước 6 — Type Check & Quality Gate:**
   - Backend: `cd back-end && npx tsc --noEmit`
   - Frontend: `cd font-end && npm run lint`
7. **Bước 7 — Báo Cáo:** Trình bày ngắn gọn kết quả, các endpoint mới và hướng dẫn kiểm thử.

