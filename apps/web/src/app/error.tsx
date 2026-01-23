"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { logClientError } from "@/lib/log-client-error";

interface GlobalErrorProps {
  error: Error;
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps): JSX.Element {
  const { t } = useTranslation();
  useEffect(() => {
    logClientError({ error, context: "global-error" });
  }, [error]);
  return (
    <html lang="pt-BR">
      <body style={{ padding: "40px" }}>
        <h1>{t("general.error")}</h1>
        <p>{error.message}</p>
        <Button type="button" variant="secondary" onClick={reset}>
          {t("general.retry")}
        </Button>
      </body>
    </html>
  );
}
