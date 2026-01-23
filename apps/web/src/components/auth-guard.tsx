"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

import { LoadingState } from "@/components/loading-state";
import { useAuthStore } from "@/lib/auth-store";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps): JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;
  const hasToken = useAuthStore((state: AuthStateSnapshot) => state.hasToken);
  const hasHydrated = useAuthStore((state: AuthStateSnapshot) => state.hasHydrated);
  useEffect(() => {
    useAuthStore.persist.rehydrate();
  }, []);
  useEffect(() => {
    if (!hasHydrated) {
      return;
    }
    if (!hasToken) {
      router.replace("/login");
    }
  }, [hasHydrated, hasToken, router]);
  if (!hasHydrated || !hasToken) {
    return <LoadingState label={t("general.loading")} />;
  }
  return <>{children}</>;
}
