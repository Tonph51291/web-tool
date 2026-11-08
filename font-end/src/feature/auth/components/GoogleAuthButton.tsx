"use client";

import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import useToast from "@/hooks/use-toast";

interface GoogleAuthButtonProps {
  onSuccess: (credential: string) => void;
  isLoading?: boolean;
  text?: "signin_with" | "signup_with" | "continue_with";
  buttonText?: string;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  onSuccess,
  text = "continue_with",
  buttonText,
}) => {
  const { error } = useToast();
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!googleClientId) {
    return (
      <button
        type="button"
        onClick={() => {
          error({
            message: "Chưa cấu hình NEXT_PUBLIC_GOOGLE_CLIENT_ID trong file .env.local",
          });
        }}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/90 text-slate-700 text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-[0.99] cursor-pointer"
      >
        <GoogleLogo />
        <span>
          {buttonText ||
            (text === "signup_with"
              ? "Đăng ký nhanh bằng Google"
              : "Tiếp tục sử dụng dịch vụ bằng Google")}
        </span>
      </button>
    );
  }

  return (
    <div className="w-full flex justify-center items-center overflow-hidden rounded-xl border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all">
      <div className="w-full [&>div]:w-full flex justify-center">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            if (credentialResponse.credential) {
              onSuccess(credentialResponse.credential);
            }
          }}
          onError={() => {
            error({ message: "Đăng nhập Google thất bại hoặc đã bị đóng" });
          }}
          theme="outline"
          shape="rectangular"
          size="large"
          text={text}
          width="100%"
        />
      </div>
    </div>
  );
};

export const GoogleLogo = () => (
  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
    <path
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      fill="#4285F4"
    />
    <path
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
      fill="#34A853"
    />
    <path
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      fill="#FBBC05"
    />
    <path
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      fill="#EA4335"
    />
  </svg>
);

export default GoogleAuthButton;
