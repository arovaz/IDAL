"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { LoginForm } from "@/components/login-form";
import { RegisterForm } from "@/components/register-form";

interface AuthPanelProps {
  mode: "login" | "register";
}

export function AuthPanel({ mode }: AuthPanelProps): JSX.Element {
  const { t } = useTranslation();
  const router = useRouter();
  const isLogin: boolean = mode === "login";
  return (
    <section className="card" style={{ minWidth: "320px", width: "100%", maxWidth: "420px" }}>
      <div className="card-header">
        <div>
          <h2>{isLogin ? t("auth.loginTitle") : t("auth.registerTitle")}</h2>
          <p>{t("auth.welcomeSubtitle")}</p>
        </div>
      </div>
      <div className="form-grid" style={{ marginTop: "16px", marginBottom: "16px" }}>
        <Button
          type="button"
          variant="secondary"
          className="button-full button-microsoft"
          onClick={() => router.push("/sso/microsoft")}
        >
          <span className="microsoft-icon" aria-hidden="true">
            <span className="microsoft-square microsoft-red" />
            <span className="microsoft-square microsoft-green" />
            <span className="microsoft-square microsoft-blue" />
            <span className="microsoft-square microsoft-yellow" />
          </span>
          <span>{t("auth.ssoButton")}</span>
        </Button>
        <small>{t("auth.ssoHelper")}</small>
      </div>
      {isLogin ? <LoginForm /> : <RegisterForm />}
      <div style={{ marginTop: "16px" }}>
        {isLogin ? (
          <Link href="/register">{t("auth.switchToRegister")}</Link>
        ) : (
          <Link href="/login">{t("auth.switchToLogin")}</Link>
        )}
      </div>
    </section>
  );
}
