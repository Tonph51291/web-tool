"use client";

import { useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { registerSchema, RegisterFormValues } from "../schemas/auth.schema";
import {
  useSendRegisterOTPMutation,
  useVerifyRegisterOTPMutation,
  useGoogleLoginMutation,
} from "./use-mutation";
import useAuthStore from "../store/auth-store";
import useToast from "@/hooks/use-toast";
import useErrorToast from "@/hooks/use-error-toast";

export const useRegister = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { success, error } = useToast();
  const handleError = useErrorToast();

  const setLoginToStore = useAuthStore((state) => state.login);

  // Trạng thái màn hình: "form" (nhập thông tin) | "otp" (nhập mã xác thực 6 số)
  const [step, setStep] = useState<"form" | "otp">("form");
  const [registeredEmail, setRegisteredEmail] = useState<string>("");
  const [otp, setOtp] = useState<string>("");
  const [countdown, setCountdown] = useState<number>(60);
  const [canResend, setCanResend] = useState<boolean>(false);

  const { mutate: mutateSendOTP, isPending: isSendingOTP } = useSendRegisterOTPMutation();
  const { mutate: mutateVerifyOTP, isPending: isVerifyingOTP } = useVerifyRegisterOTPMutation();
  const { mutate: mutateGoogle, isPending: isGoogleLoggingIn } = useGoogleLoginMutation();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  // Countdown timer cho nút gửi lại OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === "otp" && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // Bước 1: Gửi OTP đến Email
  const onSubmit = useCallback(
    (values: RegisterFormValues) => {
      mutateSendOTP(values, {
        onSuccess: (res) => {
          setRegisteredEmail(values.email.toLowerCase());
          setStep("otp");
          setCountdown(60);
          setCanResend(false);
          setOtp("");
          success({
            message: res?.message || `Mã OTP đã được gửi đến ${values.email}`,
          });
        },
        onError: (err) => {
          handleError(err);
        },
      });
    },
    [handleError, mutateSendOTP, success]
  );

  // Gửi lại mã OTP
  const onResendOTP = useCallback(() => {
    if (!canResend) return;
    const values = form.getValues();
    mutateSendOTP(values, {
      onSuccess: (res) => {
        setCountdown(60);
        setCanResend(false);
        setOtp("");
        success({ message: res?.message || `Đã gửi lại mã OTP mới đến ${values.email}` });
      },
      onError: (err) => {
        handleError(err);
      },
    });
  }, [canResend, form, handleError, mutateSendOTP, success]);

  // Bước 2: Xác minh OTP 6 số
  const onVerifyOTP = useCallback(
    (customOtp?: string) => {
      const codeToVerify = customOtp || otp;
      if (!codeToVerify || codeToVerify.length !== 6) {
        error({ message: "Vui lòng nhập đủ 6 chữ số mã OTP" });
        return;
      }

      mutateVerifyOTP(
        { email: registeredEmail, otp: codeToVerify },
        {
          onSuccess: async (res) => {
            try {
              await setLoginToStore(res.data);
              success({ message: res.message || "Đăng ký và xác thực tài khoản thành công!" });
              router.replace("/");
              router.refresh();
            } catch {
              error({ message: t("auth.error.register_failed") });
            }
          },
          onError: (err) => {
            handleError(err);
          },
        }
      );
    },
    [error, handleError, mutateVerifyOTP, otp, registeredEmail, router, setLoginToStore, success, t]
  );

  // Đăng ký nhanh qua Google OAuth
  const onGoogleLogin = useCallback(
    (credential: string) => {
      mutateGoogle(credential, {
        onSuccess: async (res) => {
          try {
            await setLoginToStore(res.data);
            success({ message: res.message || t("auth.success.login_success") });
            router.replace("/");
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
    [error, handleError, mutateGoogle, router, setLoginToStore, success, t]
  );

  const backToForm = () => {
    setStep("form");
    setOtp("");
  };

  return {
    form,
    step,
    registeredEmail,
    otp,
    setOtp,
    countdown,
    canResend,
    register: form.register,
    handleSubmit: form.handleSubmit,
    errors: form.formState.errors,
    isSubmitting: isSendingOTP || isVerifyingOTP || isGoogleLoggingIn,
    onSubmit: form.handleSubmit(onSubmit),
    onVerifyOTP,
    onResendOTP,
    onGoogleLogin,
    backToForm,
    t,
  };
};

export default useRegister;
