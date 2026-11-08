import { UserRole } from "@/lib/constants";
import { ResponseDataSuccessType, ResponseSuccessType } from "@/lib/types";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  googleId?: string | null;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponseData {
  user: User;
  token: string;
}

// Các kiểu trả về đồng nhất theo quy chuẩn ResponseDataSuccessType<T>
export type LoginResponseData = ResponseDataSuccessType<AuthResponseData>;
export type RegisterResponseData = ResponseDataSuccessType<AuthResponseData>;
export type GoogleAuthResponseData = ResponseDataSuccessType<AuthResponseData>;
export type VerifyOtpResponseData = ResponseDataSuccessType<AuthResponseData>;
export type SendOtpResponseData = ResponseDataSuccessType<SendOtpResponse>;
export type UserProfileResponseData = ResponseDataSuccessType<User>;
export type LogoutResponseData = ResponseSuccessType;

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface SendRegisterOtpDto {
  name: string;
  email: string;
  password: string;
}

export interface VerifyRegisterOtpDto {
  email: string;
  otp: string;
}

export interface SendOtpResponse {
  email: string;
  expiresInSeconds: number;
  message: string;
}
