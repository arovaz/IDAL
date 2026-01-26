"use client";

import { useTranslation } from "react-i18next";

import { PageHeader } from "@/components/page-header";
import { PlanActionList } from "@/components/plan-action-list";

export default function ActionPlansPage(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div className="form-grid">
      <PageHeader title={t("plans.title")} subtitle={t("plans.subtitle")} />
      <PlanActionList />
    </div>
  );
}
