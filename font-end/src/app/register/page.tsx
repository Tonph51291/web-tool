import { RegisterForm } from "@/feature/auth";
import { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck, Key, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Đăng ký | AutoTool.dev - Nền tảng Tự động hóa & Bản quyền Tool",
  description: "Tạo tài khoản AutoTool.dev để đặt mua và lưu trữ license key phần mềm an toàn",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFC] font-sans text-slate-800 antialiased flex flex-col justify-between selection:bg-blue-100 selection:text-blue-700 relative overflow-x-hidden">
      {/* Background Grid Pattern & Mesh Gradient */}
      <div
        className="fixed inset-0 pointer-events-none opacity-80 z-0"
        style={{
          backgroundSize: "28px 28px",
          backgroundImage:
            "radial-gradient(circle, rgba(148, 163, 184, 0.22) 1px, transparent 1px)",
        }}
      />
      <div
        className="fixed top-0 left-0 right-0 h-96 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.08) 0%, rgba(248, 250, 252, 0) 70%)",
        }}
      />

      {/* BEGIN: MainContent */}
      <main className="relative z-10 flex-grow flex items-center justify-center px-4 py-8 sm:py-12">
        <Suspense fallback={<div className="text-slate-400 text-sm">Đang tải biểu mẫu...</div>}>
          <RegisterForm />
        </Suspense>
      </main>
      {/* END: MainContent */}

      {/* BEGIN: PageFooter */}
      <footer className="relative z-10 py-6 px-4 text-center border-t border-slate-200/60 bg-white/70 backdrop-blur-sm">
        {/* Security Guarantees */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500 font-medium max-w-xl mx-auto mb-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            Bảo mật chuẩn mã hóa
          </span>
          <span className="text-slate-300">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-blue-600" />
            Bàn giao License Key tự động
          </span>
          <span className="text-slate-300">•</span>
          <span className="inline-flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            Hỗ trợ kỹ thuật 24/7
          </span>
        </div>
        {/* Copyright */}
        <p className="text-[11px] text-slate-400">
          © 2026 AutoTool.dev. Bản quyền được bảo lưu toàn diện.
        </p>
      </footer>
      {/* END: PageFooter */}
    </div>
  );
}
