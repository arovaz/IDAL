"use client";

import { useTranslation } from "react-i18next";

import { EnterpriseList } from "@/components/enterprise-list";
import { PageHeader } from "@/components/page-header";

export default function EnterprisesPage(): JSX.Element {
  const { t } = useTranslation();
  const title: string = t("enterprises.title");
  const subtitle: string = t("enterprises.subtitle");
  return (
    <div className="form-grid">
      <PageHeader title={title} subtitle={subtitle} />
      <EnterpriseList />
    </div>
  );
}
