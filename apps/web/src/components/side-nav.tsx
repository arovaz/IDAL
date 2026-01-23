"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { useAuthStore } from "@/lib/auth-store";
import { navigationItems } from "@/lib/navigation";

export function SideNav(): JSX.Element {
  const pathname: string = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;
  const clearAuth = useAuthStore((state: AuthStateSnapshot) => state.clearAuth);
  const handleSignOut = (): void => {
    clearAuth();
    router.push("/login");
  };
  return (
    <aside className="side-nav">
      <header>
        <span className="brand-title">{t("app.name")}</span>
        <span className="brand-subtitle">{t("app.subtitle")}</span>
      </header>
      <nav>
        {navigationItems.map((item: (typeof navigationItems)[number]) => (
          <Link key={item.href} href={item.href} data-active={pathname === item.href}>
            {t(item.labelKey)}
          </Link>
        ))}
      </nav>
      <div style={{ marginTop: "auto", paddingTop: "32px" }}>
        <Button type="button" variant="ghost" onClick={handleSignOut}>
          {t("auth.logoutButton")}
        </Button>
      </div>
    </aside>
  );
}
