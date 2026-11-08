"use client";

import { useTranslation } from "react-i18next";
import { useToast } from "./use-toast";
import { getMessageError } from "@/lib/utils";

export const useErrorToast = () => {
  const { error } = useToast();
  const { t } = useTranslation();

  return (err: Error | any) => {
    const message = getMessageError(err, t);
    if (!message) return;

    error({ message });
  };
};

export default useErrorToast;

