import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { AuthRepository } from '../repositories/auth.repository.js';

export class AuthHelper {
  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Determine user role during registration.
   * If there are no existing users in the system, automatically grant ADMIN role.
   */
  static async resolveInitialRole(): Promise<Role> {
    const totalUsers = await AuthRepository.countUsers();
    return totalUsers === 0 ? Role.ADMIN : Role.USER;
  }
}

