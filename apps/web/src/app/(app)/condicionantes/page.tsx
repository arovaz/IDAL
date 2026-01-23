"use client";

import { useTranslation } from "react-i18next";

import { ConditionList } from "@/components/condition-list";
import { PageHeader } from "@/components/page-header";

export default function ConditionsPage(): JSX.Element {
  const { t } = useTranslation();
  const title: string = t("conditions.title");
  const subtitle: string = t("conditions.subtitle");
  return (
    <div className="form-grid">
      <PageHeader title={title} subtitle={subtitle} />
      <ConditionList />
    </div>
  );
}
