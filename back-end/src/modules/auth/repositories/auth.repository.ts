import { Role, Prisma } from '@prisma/client';
import { prisma } from '../../../config/database.js';
import { AuthUserSummary, UserProfile } from '../types/auth.types.js';

export const userAuthSelect = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
  role: true,
  createdAt: true,
} as const;

export const userProfileSelect = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class AuthRepository {
  static async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  static async findUserById(id: string): Promise<UserProfile | null> {
    return prisma.user.findUnique({
      where: { id },
      select: userProfileSelect,
    });
  }

  static async findUserByGoogleId(googleId: string) {
    return prisma.user.findUnique({
      where: { googleId },
    });
  }

  static async countUsers(): Promise<number> {
    return prisma.user.count();
  }

  static async createUser(data: {
    email: string;
    password?: string | null;
    name: string;
    role: Role;
    googleId?: string | null;
    avatarUrl?: string | null;
  }): Promise<AuthUserSummary> {
    return prisma.user.create({
      data,
      select: userAuthSelect,
    });
  }

  static async updateUser(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  static async findEmailVerification(email: string) {
    return prisma.emailVerification.findUnique({
      where: { email },
    });
  }

  static async upsertEmailVerification(data: {
    email: string;
    name: string;
    password: string;
    otp: string;
    expiresAt: Date;
  }) {
    return prisma.emailVerification.upsert({
      where: { email: data.email },
      create: {
        email: data.email,
        name: data.name,
        password: data.password,
        otp: data.otp,
        attempts: 0,
        expiresAt: data.expiresAt,
      },
      update: {
        name: data.name,
        password: data.password,
        otp: data.otp,
        attempts: 0,
        expiresAt: data.expiresAt,
        updatedAt: new Date(),
      },
    });
  }

  static async incrementVerificationAttempts(email: string) {
    return prisma.emailVerification.update({
      where: { email },
      data: { attempts: { increment: 1 } },
    });
  }

  static async deleteEmailVerification(email: string) {
    return prisma.emailVerification
      .delete({
        where: { email },
      })
      .catch(() => null);
  }

  static async createUserAndRemoveVerification(
    userData: {
      email: string;
      name: string;
      password: string;
      role: Role;
    },
    verificationEmail: string
  ): Promise<AuthUserSummary> {
    const [newUser] = await prisma.$transaction([
      prisma.user.create({
        data: userData,
        select: userAuthSelect,
      }),
      prisma.emailVerification.delete({
        where: { email: verificationEmail },
      }),
    ]);
    return newUser;
  }
}

