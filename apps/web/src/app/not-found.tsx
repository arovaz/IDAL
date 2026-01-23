"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";

export default function NotFound(): JSX.Element {
  const { t } = useTranslation();
  return (
    <main style={{ padding: "40px" }}>
      <h1>{t("general.error")}</h1>
      <p>{t("general.notFound")}</p>
      <Link href="/dashboard">
        <Button type="button" variant="secondary">
          {t("general.back")}
        </Button>
      </Link>
    </main>
  );
}
