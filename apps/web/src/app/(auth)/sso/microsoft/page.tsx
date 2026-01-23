"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { SectionCard } from "@/components/section-card";

export default function MicrosoftSsoPage(): JSX.Element {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <SectionCard title={t("auth.sso.title")} subtitle={t("auth.sso.subtitle")}>
      <div className="form-grid">
        <p style={{ margin: 0 }}>{t("auth.sso.body")}</p>
        <Button type="button" variant="secondary" onClick={() => router.push("/login")}>
          {t("auth.sso.backToLogin")}
        </Button>
      </div>
    </SectionCard>
  );
}
