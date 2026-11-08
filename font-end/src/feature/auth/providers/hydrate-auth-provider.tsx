"use client";

import { ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { _AuthStatus } from "../const";
import useAuthStore from "../store/auth-store";
import { authService } from "../services/auth.service";
import useToast from "@/hooks/use-toast";

export const HydrateAuthProvider = ({ children }: { children: ReactNode }) => {
  const hydrate = useAuthStore((state) => state.hydrate);
  const status = useAuthStore((state) => state.status);
  const setUser = useAuthStore((state) => state.setUser);
  const setStatus = useAuthStore((state) => state.setStatus);
  const logout = useAuthStore((state) => state.logout);

  const { error } = useToast();
  const { t } = useTranslation();
  const isValidatingRef = useRef(false);

  useEffect(() => {
    const validateToken = async () => {
      if (status === _AuthStatus.INITIAL) {
        await hydrate();
        return;
      }

      if (status === _AuthStatus.HYDRATE && !isValidatingRef.current) {
        isValidatingRef.current = true;
        try {
          const res = await authService.getMe();
          await setUser(res.data);
          setStatus(_AuthStatus.AUTHORIZED);
        } catch {
          error({ message: t("common_error.invalid_or_expired_token") });
          await logout();
        } finally {
          isValidatingRef.current = false;
        }
      }
    };

    validateToken();
  }, [status, hydrate, setUser, setStatus, logout, error, t]);

  return <>{children}</>;
};

export default HydrateAuthProvider;

