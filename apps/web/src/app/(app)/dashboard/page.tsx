"use client";

import { useTranslation } from "react-i18next";

import { DashboardOverview } from "@/components/dashboard-overview";
import { PageHeader } from "@/components/page-header";

export default function DashboardPage(): JSX.Element {
  const { t } = useTranslation();
  const title: string = t("dashboard.title");
  const subtitle: string = t("dashboard.subtitle");
  return (
    <div className="form-grid">
      <PageHeader title={title} subtitle={subtitle} />
      <DashboardOverview />
    </div>
  );
}
