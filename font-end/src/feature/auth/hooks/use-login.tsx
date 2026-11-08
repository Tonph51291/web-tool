"use client";

import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { loginSchema, LoginFormValues } from "../schemas/auth.schema";
import { useLoginMutation, useGoogleLoginMutation } from "./use-mutation";
import useAuthStore from "../store/auth-store";
import useToast from "@/hooks/use-toast";
import useErrorToast from "@/hooks/use-error-toast";

export const useLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const { t } = useTranslation();
  const { success, error } = useToast();
  const handleError = useErrorToast();

  const setLoginToStore = useAuthStore((state) => state.login);

  const { mutate: mutateLogin, isPending: isLoggingIn } = useLoginMutation();
  const { mutate: mutateGoogle, isPending: isGoogleLoggingIn } = useGoogleLoginMutation();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = useCallback(
    (values: LoginFormValues) => {
      mutateLogin(values, {
        onSuccess: async (res) => {
          try {
            await setLoginToStore(res.data);
            success({ message: res.message || t("auth.success.login_success") });
            router.replace(redirectUrl);
            router.refresh();
          } catch {
            error({ message: t("auth.error.login_failed") });
          }
        },
        onError: (err) => {
          handleError(err);
        },
      });
    },
    [error, handleError, mutateLogin, redirectUrl, router, setLoginToStore, success, t]
  );

  const onGoogleLogin = useCallback(
    (credential: string) => {
      mutateGoogle(credential, {
        onSuccess: async (res) => {
          try {
            await setLoginToStore(res.data);
            success({ message: res.message || t("auth.success.login_success") });
            router.replace(redirectUrl);
            router.refresh();
          } catch {
            error({ message: t("auth.error.login_failed") });
          }
        },
        onError: (err) => {
          handleError(err);
        },
      });
    },
    [error, handleError, mutateGoogle, redirectUrl, router, setLoginToStore, success, t]
  );

  return {
    form,
    register: form.register,
    handleSubmit: form.handleSubmit,
    errors: form.formState.errors,
    isSubmitting: isLoggingIn || isGoogleLoggingIn,
    onSubmit: form.handleSubmit(onSubmit),
    onGoogleLogin,
    t,
  };
};

export default useLogin;
