import crypto from 'crypto';
import { ApiError } from '../../../utils/apiError.js';
import { signToken } from '../../../utils/jwt.js';
import { verifyEmailDomain, sendRegisterOTPEmail } from '../../../utils/email.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { AuthHelper } from '../helpers/auth.helper.js';
import { AuthResponse, SendOtpResponse } from '../types/auth.types.js';
import { SendRegisterOTPInput, VerifyRegisterOTPInput } from '../validators/auth.validation.js';

export class OtpAuthService {
  /**
   * Bước 1: Kiểm tra email, domain MX, và gửi mã OTP 6 chữ số
   */
  static async sendRegisterOTP(input: SendRegisterOTPInput): Promise<SendOtpResponse> {
    const email = input.email.toLowerCase();

    // 1. Kiểm tra email đã đăng ký tài khoản chưa
    const existingUser = await AuthRepository.findUserByEmail(email);
    if (existingUser) {
      throw ApiError.conflict('Email này đã được đăng ký tài khoản trong hệ thống');
    }

    // 2. Kiểm tra bản ghi MX của domain email
    const isDomainValid = await verifyEmailDomain(email);
    if (!isDomainValid) {
      throw ApiError.badRequest('Tên miền của email không hợp lệ hoặc không có máy chủ nhận thư');
    }

    // 3. Rate Limit gửi OTP (Tối thiểu 60s giữa các lần gửi)
    const existingVerification = await AuthRepository.findEmailVerification(email);
    if (existingVerification) {
      const now = new Date();
      const diffMs = now.getTime() - existingVerification.updatedAt.getTime();
      if (diffMs < 60 * 1000) {
        const remainingSec = Math.ceil((60 * 1000 - diffMs) / 1000);
        throw ApiError.badRequest(`Vui lòng chờ ${remainingSec} giây trước khi yêu cầu gửi lại mã OTP`);
      }
    }

    // 4. Sinh mã OTP 6 số
    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 phút

    // 5. Hash mật khẩu trước khi lưu tạm
    const hashedPassword = await AuthHelper.hashPassword(input.password);

    // 6. Lưu hoặc cập nhật bản ghi verification
    await AuthRepository.upsertEmailVerification({
      email,
      name: input.name,
      password: hashedPassword,
      otp,
      expiresAt,
    });

    // 7. Gửi email qua Resend
    await sendRegisterOTPEmail(email, input.name, otp);

    return {
      email,
      expiresInSeconds: 300,
      message: 'Mã OTP xác thực đã được gửi đến email của bạn',
    };
  }

  /**
   * Bước 2: Xác thực mã OTP và hoàn tất đăng ký tài khoản
   */
  static async verifyRegisterOTP(input: VerifyRegisterOTPInput): Promise<AuthResponse> {
    const email = input.email.toLowerCase();

    // 1. Tìm bản ghi xác thực
    const verification = await AuthRepository.findEmailVerification(email);

    if (!verification) {
      throw ApiError.badRequest('Không tìm thấy yêu cầu xác thực cho email này hoặc mã đã hết hạn');
    }

    // 2. Kiểm tra thời hạn
    if (new Date() > verification.expiresAt) {
      await AuthRepository.deleteEmailVerification(email);
      throw ApiError.badRequest('Mã OTP đã hết hiệu lực, vui lòng yêu cầu gửi lại mã mới');
    }

    // 3. Kiểm tra số lần thử (chống Brute-force: tối đa 5 lần)
    if (verification.attempts >= 5) {
      await AuthRepository.deleteEmailVerification(email);
      throw ApiError.badRequest(
        'Bạn đã nhập sai quá 5 lần. Mã OTP đã bị hủy vì lý do bảo mật, vui lòng yêu cầu mã mới'
      );
    }

    // 4. So khớp OTP
    if (verification.otp !== input.otp) {
      await AuthRepository.incrementVerificationAttempts(email);
      const remainingAttempts = 5 - (verification.attempts + 1);
      throw ApiError.badRequest(`Mã OTP không chính xác. Bạn còn ${remainingAttempts} lần thử`);
    }

    // 5. Kiểm tra lại xem email đã bị ai khác đăng ký trong lúc chờ không
    const existingUser = await AuthRepository.findUserByEmail(email);
    if (existingUser) {
      await AuthRepository.deleteEmailVerification(email);
      throw ApiError.conflict('Email này đã được đăng ký tài khoản');
    }

    // 6. Xác định role (ADMIN nếu là user đầu tiên)
    const role = await AuthHelper.resolveInitialRole();

    // 7. Tạo User chính thức & Xóa bản ghi tạm qua transaction
    const newUser = await AuthRepository.createUserAndRemoveVerification(
      {
        email,
        name: verification.name,
        password: verification.password,
        role,
      },
      email
    );

    // 8. Cấp phát JWT Token
    const token = signToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    return {
      user: newUser,
      token,
    };
  }
}

