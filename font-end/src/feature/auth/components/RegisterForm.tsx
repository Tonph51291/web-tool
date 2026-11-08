"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRegister } from "../hooks/use-register";
import { GoogleAuthButton } from "./GoogleAuthButton";
import { OtpInput } from "./OtpInput";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Terminal,
  Loader2,
  KeyRound,
  RefreshCw,
  Edit3,
  ShieldCheck,
} from "lucide-react";

export function RegisterForm() {
  const {
    form,
    step,
    registeredEmail,
    otp,
    setOtp,
    countdown,
    canResend,
    register,
    errors,
    isSubmitting,
    onSubmit,
    onVerifyOTP,
    onResendOTP,
    onGoogleLogin,
    backToForm,
    t,
  } = useRegister();

  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const passwordValue = form.watch("password") || "";

  // Password strength calculation
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { level: 0, text: "", color: "bg-slate-200" };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { level: 1, text: "Yếu", color: "bg-red-500" };
    if (score === 2) return { level: 2, text: "Trung bình", color: "bg-amber-500" };
    return { level: 3, text: "Mạnh", color: "bg-emerald-500" };
  };

  const strength = getPasswordStrength(passwordValue);

  return (
    <div className="w-full max-w-[500px]" data-purpose="register-card-wrapper">
      {/* BEGIN: RegisterCard */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-9 transition-all">
        {/* Card Top Bar: Back Link & Status Badge */}
        <div
          className="flex items-center justify-between pb-6 border-b border-slate-100"
          data-purpose="card-header-status"
        >
          {step === "otp" ? (
            <button
              type="button"
              onClick={backToForm}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors group cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-slate-400 group-hover:text-slate-700" />
              <span>Thay đổi thông tin</span>
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-slate-400 group-hover:text-slate-700" />
              <span>Trang chủ</span>
            </Link>
          )}

          {/* Quick Registration / OTP Verification Pill */}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
              step === "otp"
                ? "bg-amber-50 border border-amber-200 text-amber-700"
                : "bg-blue-50 border border-blue-200 text-blue-700"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                step === "otp" ? "bg-amber-500" : "bg-blue-500"
              }`}
            />
            <span>{step === "otp" ? "Bước 2: Xác thực OTP" : "Bước 1: Đăng ký tài khoản"}</span>
          </div>
        </div>

        {/* Brand Identity & Heading */}
        <div className="text-center pt-6 pb-6" data-purpose="brand-heading">
          {/* Logo / Step Icon */}
          <div
            className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl text-white shadow-lg mb-4 ring-4 ${
              step === "otp"
                ? "bg-gradient-to-tr from-amber-500 to-orange-500 shadow-amber-500/20 ring-amber-50"
                : "bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-blue-500/20 ring-blue-50"
            }`}
          >
            {step === "otp" ? <KeyRound className="w-7 h-7" /> : <Terminal className="w-7 h-7" />}
          </div>

          {/* Brand Name */}
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center gap-0.5">
            AutoTool<span className="text-blue-600">.dev</span>
          </h1>

          {/* Form Title & Description */}
          <h2 className="text-lg font-bold text-slate-800 mt-2">
            {step === "otp" ? "Xác minh hộp thư Email" : t("auth.register_title")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            {step === "otp"
              ? "Vui lòng nhập mã OTP gồm 6 chữ số vừa được gửi đến hòm thư của bạn"
              : t("auth.register_description")}
          </p>
        </div>

        {/* STEP 1: REGISTRATION FORM */}
        {step === "form" && (
          <>
            <form onSubmit={onSubmit} className="space-y-4" data-purpose="registration-form">
              {/* Name Input Group */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="name">
                  {t("common.name")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="name"
                    type="text"
                    placeholder="Nguyễn Văn A"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition duration-150 outline-none ${
                      errors.name ? "border-red-400" : "border-slate-200"
                    }`}
                    {...register("name")}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{errors.name.message}</p>
                )}
              </div>

              {/* Email Input Group */}
              <div>
                <label
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                  htmlFor="email"
                >
                  {t("common.email")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    placeholder="developer@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition duration-150 outline-none ${
                      errors.email ? "border-red-400" : "border-slate-200"
                    }`}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{errors.email.message}</p>
                )}
              </div>

              {/* Password Input Group */}
              <div>
                <label
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                  htmlFor="password"
                >
                  {t("common.password")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Tối thiểu 6 ký tự"
                    className={`w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/70 border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition duration-150 outline-none ${
                      errors.password ? "border-red-400" : "border-slate-200"
                    }`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                    aria-label="Hiện/ẩn mật khẩu"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-500 font-medium">
                    {errors.password.message}
                  </p>
                )}

                {/* Password strength indicator */}
                {passwordValue && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden flex gap-1">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          strength.level >= 1 ? strength.color : "bg-slate-200"
                        } w-1/3`}
                      />
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          strength.level >= 2 ? strength.color : "bg-slate-200"
                        } w-1/3`}
                      />
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          strength.level >= 3 ? strength.color : "bg-slate-200"
                        } w-1/3`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 min-w-[60px] text-right">
                      {strength.text}
                    </span>
                  </div>
                )}
              </div>

              {/* Terms Agreement Checkbox */}
              <div className="flex items-start pt-1">
                <label className="inline-flex items-start cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 focus:ring-2 focus:ring-offset-0 transition"
                  />
                  <span className="ml-2 text-xs text-slate-600 leading-normal">
                    Tôi đồng ý với{" "}
                    <span className="text-blue-600 hover:underline">Điều khoản dịch vụ</span> và{" "}
                    <span className="text-blue-600 hover:underline">Chính sách bảo mật</span>
                  </span>
                </label>
              </div>

              {/* Primary Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting || !agreeTerms}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30 transition duration-150 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang kiểm tra & gửi mã OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Tiếp tục & Nhận mã OTP</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Divider with Text */}
            <div className="relative my-6" data-purpose="divider">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-3 text-slate-400 font-semibold tracking-wider uppercase text-[10px]">
                  Hoặc đăng ký nhanh với
                </span>
              </div>
            </div>

            {/* Social Logins */}
            <div className="space-y-2.5" data-purpose="oauth-actions">
              <GoogleAuthButton
                onSuccess={onGoogleLogin}
                isLoading={isSubmitting}
                text="signup_with"
                buttonText="Đăng ký nhanh bằng Google"
              />
            </div>
          </>
        )}

        {/* STEP 2: OTP VERIFICATION FORM */}
        {step === "otp" && (
          <div className="space-y-6" data-purpose="otp-verification-screen">
            {/* Recipient Email Chip */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 overflow-hidden">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="font-semibold text-slate-700 truncate">{registeredEmail}</span>
              </div>
              <button
                type="button"
                onClick={backToForm}
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium hover:underline shrink-0 cursor-pointer ml-2"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Đổi</span>
              </button>
            </div>

            {/* OTP Input Fields */}
            <div className="py-2">
              <label className="block text-center text-xs font-semibold text-slate-700 mb-3">
                Nhập 6 chữ số mã xác thực
              </label>
              <OtpInput
                value={otp}
                onChange={setOtp}
                onComplete={(code) => onVerifyOTP(code)}
                disabled={isSubmitting}
              />
            </div>

            {/* Submit Verification Button */}
            <button
              type="button"
              onClick={() => onVerifyOTP()}
              disabled={isSubmitting || otp.length !== 6}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30 transition duration-150 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xác minh OTP...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Xác nhận & Hoàn tất đăng ký</span>
                </>
              )}
            </button>

            {/* Resend Timer / Action */}
            <div className="text-center pt-2">
              {canResend ? (
                <button
                  type="button"
                  onClick={onResendOTP}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer transition hover:underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Gửi lại mã OTP mới</span>
                </button>
              ) : (
                <p className="text-xs text-slate-400">
                  Gửi lại mã sau: <span className="font-mono font-bold text-slate-700">{countdown}s</span>
                </p>
              )}
            </div>

            {/* Helper Security Notice */}
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-[11px] text-slate-500 text-center leading-relaxed">
              Mã xác thực có hiệu lực trong 5 phút. Vui lòng kiểm tra cả thư mục Spam/Quảng cáo nếu chưa thấy email từ AutoTool.dev.
            </div>
          </div>
        )}

        {/* Card Bottom Login Link */}
        <div
          className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500"
          data-purpose="login-prompt"
        >
          {t("auth.have_account")}{" "}
          <Link
            href="/login"
            className="text-blue-600 hover:text-blue-700 font-bold ml-1 hover:underline"
          >
            {t("auth.login_now")}
          </Link>
        </div>
      </div>
      {/* END: RegisterCard */}
    </div>
  );
}

export default RegisterForm;
