"use client";

import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function SelfMonitoringPage(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div className="form-grid">
      <PageHeader title={t("selfMonitoring.title")} subtitle={t("selfMonitoring.subtitle")} />
      <EmptyState title={t("selfMonitoring.empty")} />
    </div>
  );
}
