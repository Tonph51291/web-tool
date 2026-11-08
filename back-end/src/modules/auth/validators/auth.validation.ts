import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().email('Địa chỉ email không hợp lệ').toLowerCase(),
  password: z
    .string()
    .min(6, 'Mật khẩu phải chứa ít nhất 6 ký tự')
    .max(100, 'Mật khẩu quá dài'),
  name: z.string().trim().min(2, 'Tên người dùng phải có ít nhất 2 ký tự').max(50),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Địa chỉ email không hợp lệ').toLowerCase(),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const googleAuthSchema = z.object({
  credential: z.string().min(1, 'Google credential token là bắt buộc'),
});

export const sendRegisterOTPSchema = z.object({
  email: z.string().trim().email('Địa chỉ email không hợp lệ').toLowerCase(),
  name: z.string().trim().min(2, 'Tên người dùng phải có ít nhất 2 ký tự').max(50),
  password: z
    .string()
    .min(6, 'Mật khẩu phải chứa ít nhất 6 ký tự')
    .max(100, 'Mật khẩu quá dài'),
});

export const verifyRegisterOTPSchema = z.object({
  email: z.string().trim().email('Địa chỉ email không hợp lệ').toLowerCase(),
  otp: z
    .string()
    .trim()
    .length(6, 'Mã OTP phải bao gồm đúng 6 chữ số')
    .regex(/^\d{6}$/, 'Mã OTP chỉ được chứa chữ số'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;
export type SendRegisterOTPInput = z.infer<typeof sendRegisterOTPSchema>;
export type VerifyRegisterOTPInput = z.infer<typeof verifyRegisterOTPSchema>;

