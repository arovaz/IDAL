"use client";

import { useTranslation } from "react-i18next";

import { JustificationList } from "@/components/justification-list";
import { PageHeader } from "@/components/page-header";

export default function JustificationsPage(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div className="form-grid">
      <PageHeader title={t("justifications.title")} subtitle={t("justifications.subtitle")} />
      <JustificationList />
    </div>
  );
}
