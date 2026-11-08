"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import i18n from "i18next";

import { _StorageKey } from "@/lib/storages/key";
import { Storage } from "@/lib/storages";
import { _LanguageCode } from "./constants";


export interface IApplicationStore {
  language: _LanguageCode;
  loading: boolean;

  // functions
  setLanguage: (lang: _LanguageCode) => Promise<void>;
  hydrateLanguage: () => Promise<void>;

  setLoading: (state: boolean) => void;
}

/* ===== Store ===== */

const useApplicationStore = create<IApplicationStore>()(
  devtools(
    (set) => ({
      language: _LanguageCode.VI,
      loading: false,
      location: null,
      contractType: null,

      /* ===== Actions ===== */

      setLanguage: async (lang) => {
        try {
          Storage.setItem(_StorageKey.LANGUAGE, lang);
          await i18n.changeLanguage(lang);

          set({ language: lang }, false, "app/setLanguage");
        } catch {
          // silent
        }
      },

      hydrateLanguage: async () => {
        try {
          let lang = Storage.getItem<_LanguageCode>(_StorageKey.LANGUAGE);

          if (lang !== _LanguageCode.EN && lang !== _LanguageCode.VI) {
            lang = _LanguageCode.VI;
          }

          await i18n.changeLanguage(lang);
          set({ language: lang }, false, "app/hydrateLanguage");
        } catch {
          // silent
        }
      },

      setLoading: (state) => {
        set({ loading: state }, false, "app/setLoading");
      },
    }),
    {
      name: "ApplicationStore",
      enabled: process.env.NODE_ENV === "development",
    },
  ),
);

export default useApplicationStore;
