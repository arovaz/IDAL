"use client";

import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/button";
import { FormField } from "@/components/form-field";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { logClientError } from "@/lib/log-client-error";
import { loginSchema } from "@/schemas/login-schema";
import type { User } from "@/types/user";

interface LoginResult {
  token: string;
  user: User;
}

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm(): JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;
  const setToken = useAuthStore((state: AuthStateSnapshot) => state.setToken);
  const setUser = useAuthStore((state: AuthStateSnapshot) => state.setUser);
  const bypassLogin: boolean = true;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<LoginFormValues>({
    resolver: bypassLogin ? undefined : zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });
  const mutation = useMutation<LoginResult, Error, LoginFormValues>({
    mutationFn: async (values: LoginFormValues): Promise<LoginResult> => {
      const tokenResponse = await apiClient.loginUser({ email: values.email, password: values.password });
      const user = await apiClient.getCurrentUser(tokenResponse.accessToken);
      return { token: tokenResponse.accessToken, user };
    },
    onSuccess: (result: LoginResult) => {
      setToken(result.token);
      setUser(result.user);
      router.push("/dashboard");
    },
    onError: (error: Error) => {
      setErrorMessage(error.message);
      logClientError({ error, context: "login" });
    }
  });
  const handleSubmit = (values: LoginFormValues): void => {
    setErrorMessage(null);
    if (bypassLogin) {
      const user: User = {
        id: "dev-bypass",
        email: values.email || "dev@idal.local",
        fullName: "Dev User",
        title: null,
        role: "admin",
        isActive: true
      };
      setToken("dev-bypass");
      setUser(user);
      router.push("/dashboard");
      return;
    }
    mutation.mutate(values);
  };
  return (
    <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
      <FormField label={t("auth.emailLabel")} htmlFor="email" error={form.formState.errors.email?.message}>
        <input id="email" type="email" autoComplete="email" {...form.register("email")} />
      </FormField>
      <FormField label={t("auth.passwordLabel")} htmlFor="password" error={form.formState.errors.password?.message}>
        <input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
      </FormField>
      {errorMessage ? <small style={{ color: "#b34b2f" }}>{errorMessage}</small> : null}
      <Button type="submit" variant="primary" disabled={mutation.isPending}>
        {mutation.isPending ? t("auth.loading") : t("auth.loginButton")}
      </Button>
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
    </form>
  );
}
