"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { ParameterSettings } from "@/components/parameter-settings";
import { useAuthStore } from "@/lib/auth-store";

type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

export function FloatingActions(): JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  const clearAuth = useAuthStore((state: AuthStateSnapshot) => state.clearAuth);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const handleSignOut = (): void => {
    clearAuth();
    router.push("/login");
  };
  const handleOpenSettings = (): void => {
    setIsSettingsOpen(true);
  };
  const handleCloseSettings = (): void => {
    setIsSettingsOpen(false);
  };
  return (
    <>
      <div className="floating-actions">
        <Button type="button" variant="secondary" className="floating-action-button floating-action-logout" onClick={handleSignOut}>
          {t("auth.logoutButton")}
        </Button>
        <Button
          type="button"
          variant="primary"
          className="floating-action-button floating-action-settings"
          aria-label={t("settings.button")}
          title={t("settings.button")}
          onClick={handleOpenSettings}
        >
          <span className="floating-action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.86l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.86-.34 1.7 1.7 0 0 0-1 1.54V22a2 2 0 1 1-4 0v-.08a1.7 1.7 0 0 0-1-1.54 1.7 1.7 0 0 0-1.86.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.54-1H3a2 2 0 1 1 0-4h.08a1.7 1.7 0 0 0 1.54-1 1.7 1.7 0 0 0-.34-1.86l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.54V3a2 2 0 1 1 4 0v.08a1.7 1.7 0 0 0 1 1.54 1.7 1.7 0 0 0 1.86-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.7 0 1.36.4 1.54 1H21a2 2 0 1 1 0 4h-.08a1.7 1.7 0 0 0-1.54 1Z" />
            </svg>
          </span>
        </Button>
      </div>
      <ParameterSettings isOpen={isSettingsOpen} onClose={handleCloseSettings} />
    </>
  );
}
