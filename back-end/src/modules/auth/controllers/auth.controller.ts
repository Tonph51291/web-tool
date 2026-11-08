import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { GoogleAuthService } from '../services/google-auth.service.js';
import { OtpAuthService } from '../services/otp-auth.service.js';
import { ApiResponse } from '../../../utils/apiResponse.js';
import { env } from '../../../config/env.js';

const setAuthCookie = (res: Response, token: string) => {
  res.cookie('access_token', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.register(req.body);
      setAuthCookie(res, result.token);
      return ApiResponse.created(res, result, 'Đăng ký tài khoản thành công');
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body);
      setAuthCookie(res, result.token);
      return ApiResponse.success(res, result, 'Đăng nhập thành công');
    } catch (error) {
      next(error);
    }
  }

  static async googleAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await GoogleAuthService.loginWithGoogle(req.body.credential);
      setAuthCookie(res, result.token);
      return ApiResponse.success(res, result, 'Đăng nhập Google thành công');
    } catch (error) {
      next(error);
    }
  }

  static async sendRegisterOTP(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await OtpAuthService.sendRegisterOTP(req.body);
      return ApiResponse.success(res, result, 'Mã OTP đã được gửi đến email của bạn');
    } catch (error) {
      next(error);
    }
  }

  static async verifyRegisterOTP(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await OtpAuthService.verifyRegisterOTP(req.body);
      setAuthCookie(res, result.token);
      return ApiResponse.created(res, result, 'Đăng ký và xác thực tài khoản thành công');
    } catch (error) {
      next(error);
    }
  }

  static async logout(_req: Request, res: Response, next: NextFunction) {
    try {
      res.clearCookie('access_token');
      return ApiResponse.success(res, null, 'Đăng xuất thành công');
    } catch (error) {
      next(error);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.getProfile(req.user!.id);
      return ApiResponse.success(res, user, 'Lấy thông tin tài khoản thành công');
    } catch (error) {
      next(error);
    }
  }
}

