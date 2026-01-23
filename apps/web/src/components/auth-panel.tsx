"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { LoginForm } from "@/components/login-form";
import { RegisterForm } from "@/components/register-form";

interface AuthPanelProps {
  mode: "login" | "register";
}

export function AuthPanel({ mode }: AuthPanelProps): JSX.Element {
  const { t } = useTranslation();
  const isLogin: boolean = mode === "login";
  return (
    <section className="card" style={{ minWidth: "320px", width: "100%", maxWidth: "420px" }}>
      <div className="card-header">
        <div>
          <h2>{isLogin ? t("auth.loginTitle") : t("auth.registerTitle")}</h2>
          <p>{t("auth.welcomeSubtitle")}</p>
        </div>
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
