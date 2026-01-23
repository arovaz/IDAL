"use client";

import { useTranslation } from "react-i18next";

export function AuthHero(): JSX.Element {
  const { t } = useTranslation();
  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2.5rem", margin: 0 }}>{t("app.name")}</h1>
      <p style={{ maxWidth: "320px", marginTop: "16px", color: "rgba(246, 244, 238, 0.7)" }}>{t("auth.welcomeTitle")}</p>
      <p style={{ maxWidth: "320px", marginTop: "8px", color: "rgba(246, 244, 238, 0.6)" }}>{t("auth.welcomeSubtitle")}</p>
      <ul className="auth-hero-list">
        <li>
          <span className="auth-hero-dot" aria-hidden="true" />
          <span>{t("auth.hero.bullet1")}</span>
        </li>
        <li>
          <span className="auth-hero-dot" aria-hidden="true" />
          <span>{t("auth.hero.bullet2")}</span>
        </li>
        <li>
          <span className="auth-hero-dot" aria-hidden="true" />
          <span>{t("auth.hero.bullet3")}</span>
        </li>
      </ul>
    </div>
  );
}
