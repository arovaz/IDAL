"use client";

import { useTranslation } from "react-i18next";

import { EnterpriseDetail } from "@/components/enterprise-detail";
import { PageHeader } from "@/components/page-header";

interface EnterpriseDetailPageProps {
  params: {
    enterpriseId: string;
  };
}

export default function EnterpriseDetailPage({ params }: EnterpriseDetailPageProps): JSX.Element {
  const { t } = useTranslation();
  const title: string = t("enterprises.detail.title");
  const subtitle: string = t("enterprises.detail.subtitle");
  return (
    <div className="form-grid">
      <PageHeader title={title} subtitle={subtitle} />
      <EnterpriseDetail enterpriseId={params.enterpriseId} />
    </div>
  );
}
