"use client";

import { useTranslation } from "react-i18next";

import { ConditionDetail } from "@/components/condition-detail";
import { PageHeader } from "@/components/page-header";

interface ConditionDetailPageProps {
  params: {
    conditionId: string;
  };
}

export default function ConditionDetailPage({ params }: ConditionDetailPageProps): JSX.Element {
  const { t } = useTranslation();
  const title: string = t("conditions.detail.title");
  const subtitle: string = t("conditions.detail.subtitle");
  return (
    <div className="form-grid">
      <PageHeader title={title} subtitle={subtitle} />
      <ConditionDetail conditionId={params.conditionId} />
    </div>
  );
}
