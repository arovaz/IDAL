"use client";

import { useTranslation } from "react-i18next";

import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/profile-form";

export default function ProfilePage(): JSX.Element {
  const { t } = useTranslation();
  const title: string = t("profile.title");
  const subtitle: string = t("profile.subtitle");
  return (
    <div className="form-grid">
      <PageHeader title={title} subtitle={subtitle} />
      <ProfileForm title={title} subtitle={subtitle} />
    </div>
  );
}
