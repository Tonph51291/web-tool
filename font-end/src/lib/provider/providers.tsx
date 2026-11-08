"use client";

import { useEffect, useState } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import QueryProvider from "./query-provider";
import { initI18n } from "./i18n";
import { Toaster } from "@/components/ui/sonner";
import { HydrateAuthProvider } from "@/feature/auth/providers";

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [isI18nReady, setIsI18nReady] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      await initI18n();
      setIsI18nReady(true);
    };
    initialize();
  }, []);

  if (!isI18nReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-cyan-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-400">Loading AutoTool.dev...</span>
        </div>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <QueryProvider>
        <HydrateAuthProvider>
          {children}
          <Toaster position="top-right" richColors />
        </HydrateAuthProvider>
      </QueryProvider>
    </GoogleOAuthProvider>
  );
}

