"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useLogoutMutation } from "./use-mutation";
import useAuthStore from "../store/auth-store";
import useToast from "@/hooks/use-toast";
import useErrorToast from "@/hooks/use-error-toast";

export const useLogout = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { success } = useToast();
  const handleError = useErrorToast();
  const logoutFromStore = useAuthStore((state) => state.logout);

  const { mutate, isPending } = useLogoutMutation();

  const onLogout = () => {
    mutate(undefined, {
      onSuccess: async () => {
        await logoutFromStore();
        success({ message: t("auth.success.logout_success") });
        router.push("/login");
        router.refresh();
      },
      onError: async (err) => {
        handleError(err);
        await logoutFromStore();
        router.push("/login");
      },
    });
  };

  return {
    onLogout,
    isLoggingOut: isPending,
  };
};

export default useLogout;

