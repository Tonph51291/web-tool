"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User, LoginDto, RegisterDto } from "@/types/auth.types";
import { authService } from "@/feature/auth/services/auth.service";
import { tokenStorage } from "@/lib/token";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshProfile = useCallback(async () => {
    try {
      const token = tokenStorage.get();
      if (!token) {
        setUser(null);
        return;
      }
      const res = await authService.getMe();
      setUser(res.data);
    } catch {
      tokenStorage.remove();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (dto: LoginDto) => {
    const res = await authService.login(dto);
    if (res.data.token) {
      tokenStorage.set(res.data.token);
    }
    setUser(res.data.user);
  };

  const register = async (dto: RegisterDto) => {
    const res = await authService.register(dto);
    if (res.data.token) {
      tokenStorage.set(res.data.token);
    }
    setUser(res.data.user);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      tokenStorage.remove();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === "ADMIN",
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
