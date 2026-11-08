import { OAuth2Client } from 'google-auth-library';
import { env } from '../../../config/env.js';
import { ApiError } from '../../../utils/apiError.js';
import { signToken } from '../../../utils/jwt.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { AuthHelper } from '../helpers/auth.helper.js';
import { AuthResponse } from '../types/auth.types.js';

const googleClient = new OAuth2Client();

export class GoogleAuthService {
  static async loginWithGoogle(credential: string): Promise<AuthResponse> {
    if (!env.GOOGLE_CLIENT_ID) {
      throw ApiError.internal('Hệ thống chưa cấu hình GOOGLE_CLIENT_ID');
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      throw ApiError.unauthorized('Google token không hợp lệ hoặc đã hết hạn');
    }

    if (!payload || !payload.email) {
      throw ApiError.badRequest('Tài khoản Google không có email hợp lệ');
    }

    const email = payload.email.toLowerCase();
    const googleId = payload.sub;
    const name = payload.name || email.split('@')[0];
    const avatarUrl = payload.picture || null;

    // 1. Kiểm tra tài khoản theo googleId
    let user = await AuthRepository.findUserByGoogleId(googleId);

    if (!user) {
      // 2. Nếu chưa có theo googleId, tìm theo email đã đăng ký
      user = await AuthRepository.findUserByEmail(email);

      if (user) {
        // Tự động liên kết tài khoản cũ với Google ID và Avatar nếu chưa có
        user = await AuthRepository.updateUser(user.id, {
          googleId,
          avatarUrl: user.avatarUrl || avatarUrl,
        });
      } else {
        // 3. Người dùng hoàn toàn mới -> Đăng ký tự động
        const role = await AuthHelper.resolveInitialRole();

        const createdUser = await AuthRepository.createUser({
          email,
          name,
          googleId,
          avatarUrl,
          role,
          password: null,
        });

        const token = signToken({
          id: createdUser.id,
          email: createdUser.email,
          role: createdUser.role,
        });

        return {
          user: createdUser,
          token,
        };
      }
    } else if (!user.avatarUrl && avatarUrl) {
      // Cập nhật avatar mới nhất từ Google nếu hiện tại chưa có
      user = await AuthRepository.updateUser(user.id, {
        avatarUrl,
      });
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
}

