# Workflow: Create New Feature (End-to-End)

Quy trình chuẩn từng bước để AI Agent triển khai một Feature mới hoàn chỉnh từ yêu cầu nghiệp vụ của người dùng.

---

## Sơ Đồ Quy Trình

```mermaid
flowchart TD
    A["1. Nhận yêu cầu nghiệp vụ"] --> B["2. Đọc AGENTS.md & Rules liên quan"]
    B --> C["3. Khảo sát DB & Schema hiện có"]
    C --> D{"Cần sửa DB?"}
    D -- Có --> E["4. Chạy Database Migration Workflow"]
    D -- Không --> F["5. Phát triển Backend Module (API)"]
    E --> F
    F --> G["6. Viết API Integration Test / Verification"]
    G --> H["7. Phát triển Frontend Feature"]
    H --> I["8. Ghép nối Route trong App Router"]
    I --> J["9. Chạy TypeCheck & Lint (Backend + Frontend)"]
    J --> K["10. Báo cáo kết quả và tài liệu bàn giao"]
```

---

## Chi Tiết Các Bước Thực Hiện

### Bước 1: Tiếp Nhận & Phân Tích Phạm Vi
- Đọc kỹ mô tả nghiệp vụ của người dùng.
- Xác định đối tượng sử dụng: Khách hàng vãng lai, Khách hàng đã đăng nhập, hay Quản trị viên (Admin).
- Xác định tài nguyên liên quan (ví dụ: `tools`, `orders`, `payments`, `licenses`).

### Bước 2: Thiết Kế Dữ Liệu & Database
- Nếu cần bảng mới hoặc trường mới:
  1. Mở `back-end/prisma/schema.prisma`.
  2. Thêm Model / Field / Relation tuân thủ `rules/database-postgresql.md`.
  3. Chạy `npm run prisma:migrate -- --name <feature_name>` trong thư mục `back-end`.
  4. Chạy `npm run prisma:generate`.

### Bước 3: Triển Khai Backend Module
- Tạo thư mục `back-end/src/modules/<feature_name>/` theo cấu trúc:
  - `validators/<feature>.validation.ts`: Zod schema cho input/query.
  - `types/<feature>.types.ts`: DTOs và Response types.
  - `repositories/<feature>.repository.ts`: Prisma queries với projection select.
  - `services/<feature>.service.ts`: Business logic, Zero-Trust calculations, throw `ApiError`.
  - `controllers/<feature>.controller.ts`: Gọi Service, trả `ApiResponse.success` / `created`.
  - `routes/<feature>.routes.ts`: Router với middlewares `authenticate`, `authorize`, `validateData`.
  - `index.ts`: Barrel export.
- Đăng ký route mới vào `back-end/src/app.ts`:
  ```typescript
  import { featureRoutes } from './modules/feature/index.js';
  app.use('/api/v1/feature', featureRoutes);
  ```

### Bước 4: Triển Khai Frontend Feature
- Tạo thư mục `font-end/src/feature/<group>/<feature_name>/`:
  - `schemas/<feature>.schema.ts`: Zod validation form.
  - `services/<feature>.service.ts`: Gọi `apiClient` tương ứng Backend.
  - `hooks/use-mutation.tsx` & `hooks/use-query.tsx`: TanStack Query hooks.
  - `hooks/use-<feature>.tsx`: Controller hook gắn form với mutation, toast, navigation.
  - `components/<FeatureCard>.tsx`, `<FeatureForm>.tsx`, `<FeatureList>.tsx`.
  - `index.ts`: Export công khai.
- Tạo hoặc cập nhật kiểu dữ liệu trong `font-end/src/types/<feature>.types.ts`.

### Bước 5: Ghép Nối App Router
- Tạo trang `font-end/src/app/(store)/<feature>/page.tsx` hoặc `font-end/src/app/admin/<feature>/page.tsx`.
- Khai báo SEO Metadata: `export const metadata: Metadata = { ... }`.
- Bọc UI trong `<Suspense fallback={<LoadingState />}>`.
- Mount component từ `feature/`.

### Bước 6: Kiểm Thử & Nghiệm Thu
- Chạy Type Check:
  - Backend: `npm run build` hoặc `npx tsc --noEmit`
  - Frontend: `npm run lint` hoặc `npx tsc --noEmit`
- Kiểm tra lại các quy chuẩn trong `checklists/feature-completion.md`.

