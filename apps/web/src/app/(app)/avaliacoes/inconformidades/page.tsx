"use client";

import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function NonconformitiesPage(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div className="form-grid">
      <PageHeader title={t("nonconformities.title")} subtitle={t("nonconformities.subtitle")} />
      <EmptyState title={t("nonconformities.empty")} />
    </div>
  );
}
