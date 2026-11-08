"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLogin } from "../hooks/use-login";
import { GoogleAuthButton } from "./GoogleAuthButton";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Terminal,
  Loader2,
} from "lucide-react";

export function LoginForm() {
  const { register, errors, isSubmitting, onSubmit, onGoogleLogin, t } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  return (
    <div className="w-full max-w-[500px]" data-purpose="login-card-wrapper">
      {/* BEGIN: LoginCard */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-9 transition-all">
        {/* Card Top Bar: Back Link & Security Badge */}
        <div
          className="flex items-center justify-between pb-6 border-b border-slate-100"
          data-purpose="card-header-status"
        >
          {/* Back to home navigation */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-slate-400 group-hover:text-slate-700" />
            <span>Trang chủ</span>
          </Link>

          {/* SSL Certificate Pill */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>SSL 256-Bit Encrypted</span>
          </div>
        </div>

        {/* Brand Identity & Heading */}
        <div className="text-center pt-6 pb-6" data-purpose="brand-heading">
          {/* Terminal Icon Logo */}
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20 mb-4 ring-4 ring-blue-50">
            <Terminal className="w-7 h-7" />
          </div>

          {/* Brand Name */}
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center gap-0.5">
            AutoTool<span className="text-blue-600">.dev</span>
          </h1>

          {/* Form Title & Description */}
          <h2 className="text-lg font-bold text-slate-800 mt-2">
            {t("auth.login_title")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            {t("auth.login_description")}
          </p>
        </div>

        {/* BEGIN: LoginForm */}
        <form onSubmit={onSubmit} className="space-y-4" data-purpose="authentication-form">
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
              <p className="mt-1 text-xs text-red-500 font-medium">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password Input Group */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                className="block text-xs font-semibold text-slate-700"
                htmlFor="password"
              >
                {t("common.password")} <span className="text-red-500">*</span>
              </label>
              <span className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer">
                Quên mật khẩu?
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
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
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-slate-400" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500 font-medium">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 focus:ring-2 focus:ring-offset-0 transition"
              />
              <span className="ml-2 text-xs text-slate-600 font-medium">
                Ghi nhớ đăng nhập trong 30 ngày
              </span>
            </label>
          </div>

          {/* Primary Submit CTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30 transition duration-150 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <span>{t("auth.login")}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>
        {/* END: LoginForm */}

        {/* Divider with Text */}
        <div className="relative my-6" data-purpose="divider">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-slate-400 font-semibold tracking-wider uppercase text-[10px]">
              Hoặc tiếp tục với
            </span>
          </div>
        </div>

        {/* BEGIN: SocialLogins */}
        <div className="space-y-2.5" data-purpose="oauth-actions">
          <GoogleAuthButton
            onSuccess={onGoogleLogin}
            isLoading={isSubmitting}
            text="continue_with"
            buttonText="Tiếp tục sử dụng dịch vụ bằng Google"
          />
        </div>
        {/* END: SocialLogins */}

        {/* Card Bottom Registration Link */}
        <div
          className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500"
          data-purpose="registration-prompt"
        >
          {t("auth.no_account")}{" "}
          <Link
            href="/register"
            className="text-blue-600 hover:text-blue-700 font-bold ml-1 hover:underline"
          >
            {t("auth.register_now")}
          </Link>
        </div>
      </div>
      {/* END: LoginCard */}
    </div>
  );
}

export default LoginForm;
