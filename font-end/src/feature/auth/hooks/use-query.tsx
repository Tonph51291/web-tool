"use client";

import { useQuery } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { tokenStorage } from "@/lib/token";

export const authQueryKeys = {
  me: ["auth", "me"] as const,
};

/**
 * Hook GET lấy thông tin tài khoản hiện tại (/auth/me)
 */
export const useProfileQuery = (enabled = true) => {
  return useQuery({
    queryKey: authQueryKeys.me,
    queryFn: () => authService.getMe(),
    enabled: enabled && !!tokenStorage.get(),
    staleTime: 5 * 60 * 1000,
  });
};
