"use client";

import { useTranslation } from "react-i18next";

import { PageHeader } from "@/components/page-header";
import { TransporterList } from "@/components/transporter-list";

export default function TransportadorasPage(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div className="form-grid">
      <PageHeader title={t("transporters.title")} subtitle={t("transporters.subtitle")} />
      <TransporterList />
    </div>
  );
}
