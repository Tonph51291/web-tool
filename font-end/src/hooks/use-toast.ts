"use client";

import { toast } from "sonner";
import { useCallback } from "react";

export type SetMessage = {
  title?: string;
  message: string;
};

export const useToast = () => {
  const show = useCallback(
    (type: "success" | "error" | "warn" | "info", set: SetMessage | string) => {
      const message = typeof set === "string" ? set : set.message;
      const title = typeof set === "string" ? undefined : set.title;
      const content = title ? `${title}\n${message}` : message;

      switch (type) {
        case "success":
          toast.success(content);
          break;
        case "error":
          toast.error(content);
          break;
        case "warn":
          toast.warning(content);
          break;
        case "info":
          toast.info(content);
          break;
      }
    },
    []
  );

  return {
    success: (set: SetMessage | string) => show("success", set),
    error: (set: SetMessage | string) => show("error", set),
    warning: (set: SetMessage | string) => show("warn", set),
    info: (set: SetMessage | string) => show("info", set),
  };
};

export default useToast;

