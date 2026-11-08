import apiClient from "@/lib/axios";
import {
  LoginDto,
  LoginResponseData,
  RegisterDto,
  RegisterResponseData,
  SendRegisterOtpDto,
  SendOtpResponseData,
  VerifyRegisterOtpDto,
  VerifyOtpResponseData,
  GoogleAuthResponseData,
  UserProfileResponseData,
  LogoutResponseData,
} from "@/types/auth.types";

export const authService = {
  login: async (data: LoginDto): Promise<LoginResponseData> => {
    const res = await apiClient.post<LoginResponseData>("/auth/login", data);
    return res.data;
  },

  register: async (data: RegisterDto): Promise<RegisterResponseData> => {
    const res = await apiClient.post<RegisterResponseData>("/auth/register", data);
    return res.data;
  },

  sendRegisterOTP: async (data: SendRegisterOtpDto): Promise<SendOtpResponseData> => {
    const res = await apiClient.post<SendOtpResponseData>("/auth/send-register-otp", data);
    return res.data;
  },

  verifyRegisterOTP: async (data: VerifyRegisterOtpDto): Promise<VerifyOtpResponseData> => {
    const res = await apiClient.post<VerifyOtpResponseData>("/auth/verify-register-otp", data);
    return res.data;
  },

  googleLogin: async (credential: string): Promise<GoogleAuthResponseData> => {
    const res = await apiClient.post<GoogleAuthResponseData>("/auth/google", { credential });
    return res.data;
  },

  logout: async (): Promise<LogoutResponseData> => {
    const res = await apiClient.post<LogoutResponseData>("/auth/logout");
    return res.data;
  },

  getMe: async (): Promise<UserProfileResponseData> => {
    const res = await apiClient.get<UserProfileResponseData>("/auth/me");
    return res.data;
  },
};

export default authService;
