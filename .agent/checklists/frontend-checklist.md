# Frontend Quality Checklist (Next.js 14 App Router)

Checklist này phải được kiểm tra trước khi hoàn thành bất kỳ tính năng hoặc sửa lỗi nào ở phía Frontend (`font-end/`).

---

## 1. Cấu Trúc File & Routing
- [ ] File `page.tsx` đóng vai trò là Server Component (chứa `export const metadata: Metadata`, không có `"use client"`).
- [ ] Mọi component con sử dụng `useSearchParams()` đều được bọc trong `<Suspense fallback={...}>`.
- [ ] Mã nguồn đặt đúng thư mục Feature: `src/feature/<group>/<feature_name>/`.
- [ ] Có file `index.ts` đóng gói các public exports của Feature.

## 2. Quản Lý Trạng Thái & Form
- [ ] Form sử dụng React Hook Form kết hợp `@hookform/resolvers/zod`.
- [ ] Schema validation khai báo bằng Zod trong `schemas/<feature>.schema.ts`.
- [ ] Logic form, submit, handling được tách ra Custom Hook (`hooks/use-<feature>.tsx`).
- [ ] Nút submit hiển thị trạng thái loading (`isSubmitting` / `isPending`) và vô hiệu hóa (`disabled`) khi đang gửi yêu cầu.

## 3. Tương Tác API & Cache
- [ ] Mọi API call đều gọi qua `apiClient` (`src/lib/axios.ts`).
- [ ] Tác vụ đọc dữ liệu (GET) dùng `useQuery` với `queryKey` rõ ràng.
- [ ] Tác vụ thay đổi dữ liệu (POST, PUT, DELETE) dùng `useMutation`.
- [ ] Xử lý thành công trong `onSuccess`: Gọi `useToast().success()` và điều hướng hoặc làm mới dữ liệu.
- [ ] Xử lý thất bại trong `onError`: Chuyển tiếp lỗi vào `useErrorToast()`.

## 4. Bảo Mật & Biến Môi Trường
- [ ] Không có private key, secret token hay biến môi trường nhạy cảm nào được đọc ở client.
- [ ] Chỉ sử dụng biến môi trường có tiền tố `NEXT_PUBLIC_`.
- [ ] Không lưu mật khẩu hoặc thông tin thẻ/tài khoản ngân hàng thô vào localStorage hay Zustand store không mã hóa.

## 5. UI/UX & Đa Ngôn Ngữ (i18n)
- [ ] Sử dụng các component UI dùng chung từ `src/components/ui/` hoặc Tailwind utility classes chuẩn.
- [ ] Giao diện responsive trên cả Mobile, Tablet và Desktop.
- [ ] Các chuỗi văn bản thông báo hoặc nhãn sử dụng `useTranslation()` từ `react-i18next` khi thích hợp.

## 6. Type Check
- [ ] Không sử dụng `any`.
- [ ] Chạy `npm run lint` hoặc `npx tsc --noEmit` tại `font-end/` thành công không có lỗi.

