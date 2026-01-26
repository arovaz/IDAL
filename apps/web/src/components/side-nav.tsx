"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { useAuthStore } from "@/lib/auth-store";
import { navigationItems } from "@/lib/navigation";

export function SideNav(): JSX.Element {
  const pathname: string = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const groupItems = useMemo(
    () => navigationItems.filter((item) => item.type === "group"),
    []
  );
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    return groupItems.reduce<Record<string, boolean>>((acc, item) => {
      if (item.type === "group") {
        acc[item.labelKey] = item.children.some((child) => child.href === pathname);
      }
      return acc;
    }, {});
  });
  type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;
  const clearAuth = useAuthStore((state: AuthStateSnapshot) => state.clearAuth);
  const handleSignOut = (): void => {
    clearAuth();
    router.push("/login");
  };
  useEffect(() => {
    setOpenGroups((prev) => {
      let changed = false;
      const next = { ...prev };
      groupItems.forEach((item) => {
        if (item.type !== "group") {
          return;
        }
        const isActive = item.children.some((child) => child.href === pathname);
        if (!(item.labelKey in next)) {
          next[item.labelKey] = isActive;
          changed = true;
        } else if (isActive && !next[item.labelKey]) {
          next[item.labelKey] = true;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [groupItems, pathname]);

  const getGroupId = (labelKey: string): string =>
    `nav-group-${labelKey.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

  return (
    <aside className="side-nav">
      <header>
        <span className="brand-title">{t("app.name")}</span>
        <span className="brand-subtitle">{t("app.subtitle")}</span>
      </header>
      <nav>
        {navigationItems.map((item: (typeof navigationItems)[number]) => {
          if (item.type === "group") {
            const isOpen = openGroups[item.labelKey] ?? false;
            const groupId = getGroupId(item.labelKey);
            return (
              <div key={item.labelKey} className="nav-group">
                <button
                  type="button"
                  className="nav-group-title"
                  aria-expanded={isOpen}
                  aria-controls={groupId}
                  onClick={() =>
                    setOpenGroups((prev) => ({
                      ...prev,
                      [item.labelKey]: !isOpen
                    }))
                  }
                >
                  <span>{t(item.labelKey)}</span>
                  <span className="nav-group-icon" aria-hidden="true" />
                </button>
                <div id={groupId} className="nav-subnav" data-open={isOpen}>
                  {item.children.map((child) => (
                    <Link key={child.href} href={child.href} data-active={pathname === child.href}>
                      {t(child.labelKey)}
                    </Link>
                  ))}
                </div>
              </div>
            );
          }
          return (
            <Link key={item.href} href={item.href} data-active={pathname === item.href}>
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
      <div style={{ marginTop: "auto", paddingTop: "32px" }}>
        <Button type="button" variant="ghost" onClick={handleSignOut}>
          {t("auth.logoutButton")}
        </Button>
      </div>
    </aside>
  );
}
