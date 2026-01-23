"use client";

import { useTranslation } from "react-i18next";

import { PageHeader } from "@/components/page-header";
import { PointForm } from "@/components/point-form";
import { SectionCard } from "@/components/section-card";

export default function PointsPage(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div className="form-grid">
      <PageHeader title={t("points.title")} subtitle={t("points.subtitle")} />
      <SectionCard title={t("points.new")} subtitle={t("points.subtitle")}>
        <PointForm />
      </SectionCard>
    </div>
  );
}
