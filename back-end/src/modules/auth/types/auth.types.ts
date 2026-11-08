import { Role } from '@prisma/client';

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: Role;
  createdAt: Date;
}

export interface UserProfile extends AuthUserSummary {
  updatedAt: Date;
}

export interface AuthResponse {
  user: AuthUserSummary;
  token: string;
}

export interface SendOtpResponse {
  email: string;
  expiresInSeconds: number;
  message: string;
}

