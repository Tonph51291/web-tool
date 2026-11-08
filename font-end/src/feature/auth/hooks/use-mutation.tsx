"use client";

import { useMutation } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import {
  LoginDto,
  RegisterDto,
  SendRegisterOtpDto,
  VerifyRegisterOtpDto,
} from "@/types/auth.types";

/**
 * Hook Mutation cho Đăng nhập (POST /auth/login)
 */
export const useLoginMutation = () => {
  return useMutation({
    mutationFn: (data: LoginDto) => authService.login(data),
  });
};

/**
 * Hook Mutation gửi mã OTP đăng ký (POST /auth/send-register-otp)
 */
export const useSendRegisterOTPMutation = () => {
  return useMutation({
    mutationFn: (data: SendRegisterOtpDto) => authService.sendRegisterOTP(data),
  });
};

/**
 * Hook Mutation xác thực mã OTP đăng ký (POST /auth/verify-register-otp)
 */
export const useVerifyRegisterOTPMutation = () => {
  return useMutation({
    mutationFn: (data: VerifyRegisterOtpDto) => authService.verifyRegisterOTP(data),
  });
};

/**
 * Hook Mutation cho Đăng ký trực tiếp (POST /auth/register)
 */
export const useRegisterMutation = () => {
  return useMutation({
    mutationFn: (data: RegisterDto) => authService.register(data),
  });
};

/**
 * Hook Mutation cho Đăng nhập / Đăng ký Google (POST /auth/google)
 */
export const useGoogleLoginMutation = () => {
  return useMutation({
    mutationFn: (credential: string) => authService.googleLogin(credential),
  });
};

/**
 * Hook Mutation cho Đăng xuất (POST /auth/logout)
 */
export const useLogoutMutation = () => {
  return useMutation({
    mutationFn: () => authService.logout(),
  });
};
