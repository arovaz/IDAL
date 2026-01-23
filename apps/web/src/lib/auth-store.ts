"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { User } from "@/types/user";

interface AuthState {
  token: string | null;
  user: User | null;
  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  clearAuth: () => void;
  hasToken: boolean;
  hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
}

const storageKey: string = "idal-auth";
const noopStorage = {
  getItem: (_name: string): string | null => null,
  setItem: (_name: string, _value: string): void => {},
  removeItem: (_name: string): void => {}
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setToken: (token: string | null) => {
        const hasToken: boolean = Boolean(token);
        set({ token, hasToken });
      },
      setUser: (user: User | null) => {
        set({ user });
      },
      clearAuth: () => {
        set({ token: null, user: null, hasToken: false });
      },
      hasToken: false,
      hasHydrated: false,
      setHasHydrated: (hasHydrated: boolean) => {
        set({ hasHydrated });
      }
    }),
    {
      name: storageKey,
      storage: createJSONStorage(() => (typeof window === "undefined" ? noopStorage : localStorage)),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
