# Workflow: Create New API Endpoint (Backend)

Quy trình chuẩn để tạo mới một API endpoint trên Backend Express theo kiến trúc Clean Architecture / Modular Monolith đã thiết lập trong `auth`.

---

## Các Bước Thực Hiện

### Bước 1: Xác Định API Contract
1. **HTTP Method & Path:** Ví dụ `POST /api/v1/tools/:id/purchase`.
2. **Quyền truy cập:**
   - Public (không cần token).
   - Authenticated User (`authenticate`).
   - Admin only (`authenticate, authorize('ADMIN')`).
3. **Dữ liệu đầu vào (Input Payload / Query / Params):**
   - Viết Zod Schema trong `validators/<module>.validation.ts`.
   - Export Type bằng `z.infer`.
4. **Dữ liệu đầu ra (Output Data):**
   - Định nghĩa Interface trong `types/<module>.types.ts`.

---

### Bước 2: Triển Khai Theo Thứ Tự Từ Dưới Lên (Bottom-Up)

#### 1. Repository (`repositories/<module>.repository.ts`)
Viết phương thức truy vấn CSDL:
```typescript
static async findSomething(id: string) {
  return prisma.modelName.findUnique({
    where: { id },
    select: somethingSelectMask,
  });
}
```

#### 2. Service (`services/<module>.service.ts`)
Viết logic nghiệp vụ, xác thực điều kiện và kiểm tra bảo mật:
```typescript
static async executeAction(userId: string, input: ActionInput): Promise<ActionOutput> {
  // 1. Kiểm tra tồn tại
  const record = await ModuleRepository.findSomething(input.id);
  if (!record) {
    throw ApiError.notFound('Không tìm thấy tài nguyên yêu cầu');
  }

  // 2. Kiểm tra tính hợp lệ
  if (!record.isActive) {
    throw ApiError.badRequest('Tài nguyên đã bị vô hiệu hóa');
  }

  // 3. Thực thi nghiệp vụ & Transaction nếu cần
  const result = await ModuleRepository.performUpdate(...);

  return result;
}
```

#### 3. Controller (`controllers/<module>.controller.ts`)
Nhận request, gọi service, trả response:
```typescript
static async handleAction(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await ModuleService.executeAction(req.user!.id, req.body);
    return ApiResponse.success(res, result, 'Thao tác hoàn tất thành công');
  } catch (error) {
    next(error);
  }
}
```

#### 4. Route (`routes/<module>.routes.ts`)
Gắn route vào router kèm validation middleware:
```typescript
router.post(
  '/:id/purchase',
  authenticate,
  validateData(actionSchema),
  ModuleController.handleAction
);
```

---

### Bước 3: Xác Minh & Type Check
Chạy kiểm tra TypeScript của backend:
```bash
cd back-end && npx tsc --noEmit
```
Đảm bảo không phát sinh lỗi biên dịch, không thiếu đuôi `.js` trong imports.

