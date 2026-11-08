"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { _AuthStatus } from "../const";
import { AuthResponseData, User } from "@/types/auth.types";
import { SecureStorage, Storage } from "@/lib/storages";
import { _StorageKey } from "@/lib/storages/key";
import { tokenStorage } from "@/lib/token";

export interface IAuthStore {
  status: _AuthStatus;
  token: string | null;
  user: User | null;

  login: (data: AuthResponseData) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
  setUser: (user: User | null) => Promise<void>;
  setStatus: (status: _AuthStatus) => void;
}

export const useAuthStore = create<IAuthStore>()(
  devtools(
    (set) => ({
      status: _AuthStatus.INITIAL,
      token: null,
      user: null,

      login: async (data: AuthResponseData) => {
        SecureStorage.setItem(_StorageKey.SECURE_AUTH_TOKEN, data.token);
        Storage.setItem(_StorageKey.USER_LOGIN, data.user);
        tokenStorage.set(data.token);

        set(
          { user: data.user, token: data.token, status: _AuthStatus.AUTHORIZED },
          false,
          "auth/login"
        );
      },

      logout: async () => {
        SecureStorage.removeItem(_StorageKey.SECURE_AUTH_TOKEN);
        Storage.removeItem(_StorageKey.USER_LOGIN);
        tokenStorage.remove();

        set(
          { user: null, token: null, status: _AuthStatus.UNAUTHORIZED },
          false,
          "auth/logout"
        );
      },

      hydrate: async () => {
        const token =
          SecureStorage.getItem<string>(_StorageKey.SECURE_AUTH_TOKEN) ||
          tokenStorage.get();
        const user = Storage.getItem<User>(_StorageKey.USER_LOGIN);

        if (user && token) {
          set({ user, token, status: _AuthStatus.HYDRATE }, false, "auth/hydrate");
        } else {
          set(
            { user: null, token: null, status: _AuthStatus.UNAUTHORIZED },
            false,
            "auth/hydrate-unauthorized"
          );
        }
      },

      setUser: async (user: User | null) => {
        if (user) {
          Storage.setItem(_StorageKey.USER_LOGIN, user);
        } else {
          Storage.removeItem(_StorageKey.USER_LOGIN);
        }
        set({ user }, false, "auth/setUser");
      },

      setStatus: (status: _AuthStatus) => set({ status }, false, "auth/setStatus"),
    }),
    {
      name: "AuthStore",
      enabled: process.env.NODE_ENV === "development",
    }
  )
);

export default useAuthStore;

