import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { _LanguageCode } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const checkLanguage = (lang: string): boolean => {
  return [_LanguageCode.VI, _LanguageCode.EN].includes(lang as _LanguageCode);
};

export const getMessageError = (
  err: any,
  t?: (key: string) => string
): string => {
  if (!err) return "";

  // 1. Backend error with validation errors array
  const apiErrors = err.response?.data?.errors;
  if (Array.isArray(apiErrors) && apiErrors.length > 0) {
    return apiErrors[0].message || apiErrors[0];
  }

  // 2. Backend standard ApiResponse message
  if (err.response?.data?.message) {
    return err.response.data.message;
  }

  // 3. Axios / JS Error message
  if (err.message) {
    return err.message;
  }

  // 4. Fallback unknown error
  return t ? t("common_error.unknown_error") : "Đã xảy ra lỗi không xác định";
};

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function formatDate(dateInput: string | Date): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function truncateText(text: string, maxLength: number): string {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}


