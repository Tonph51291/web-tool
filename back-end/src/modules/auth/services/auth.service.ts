import { ApiError } from '../../../utils/apiError.js';
import { signToken } from '../../../utils/jwt.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { AuthHelper } from '../helpers/auth.helper.js';
import { GoogleAuthService } from './google-auth.service.js';
import { OtpAuthService } from './otp-auth.service.js';
import { AuthResponse, SendOtpResponse, UserProfile } from '../types/auth.types.js';
import {
  RegisterInput,
  LoginInput,
  SendRegisterOTPInput,
  VerifyRegisterOTPInput,
} from '../validators/auth.validation.js';

export class AuthService {
  /**
   * Đăng ký tài khoản trực tiếp bằng email & password
   */
  static async register(input: RegisterInput): Promise<AuthResponse> {
    const existingUser = await AuthRepository.findUserByEmail(input.email);

    if (existingUser) {
      throw ApiError.conflict('Email này đã được đăng ký trong hệ thống');
    }

    const role = await AuthHelper.resolveInitialRole();
    const hashedPassword = await AuthHelper.hashPassword(input.password);

    const newUser = await AuthRepository.createUser({
      email: input.email,
      password: hashedPassword,
      name: input.name,
      role,
    });

    const token = signToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    return { user: newUser, token };
  }

  /**
   * Đăng nhập bằng email & password
   */
  static async login(input: LoginInput): Promise<AuthResponse> {
    const user = await AuthRepository.findUserByEmail(input.email);

    if (!user || !user.password) {
      throw ApiError.unauthorized('Email hoặc mật khẩu không chính xác');
    }

    const isMatch = await AuthHelper.comparePassword(input.password, user.password);
    if (!isMatch) {
      throw ApiError.unauthorized('Email hoặc mật khẩu không chính xác');
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  /**
   * Lấy thông tin cá nhân của người dùng đang đăng nhập
   */
  static async getProfile(userId: string): Promise<UserProfile> {
    const user = await AuthRepository.findUserById(userId);

    if (!user) {
      throw ApiError.notFound('Không tìm thấy thông tin tài khoản');
    }

    return user;
  }

  // --- Facade methods for specialized auth services ---

  /**
   * Đăng nhập hoặc liên kết tài khoản qua Google OAuth
   */
  static async loginWithGoogle(credential: string): Promise<AuthResponse> {
    return GoogleAuthService.loginWithGoogle(credential);
  }

  /**
   * Gửi mã OTP xác thực đăng ký email
   */
  static async sendRegisterOTP(input: SendRegisterOTPInput): Promise<SendOtpResponse> {
    return OtpAuthService.sendRegisterOTP(input);
  }

  /**
   * Xác thực mã OTP và kích hoạt tài khoản
   */
  static async verifyRegisterOTP(input: VerifyRegisterOTPInput): Promise<AuthResponse> {
    return OtpAuthService.verifyRegisterOTP(input);
  }
}

