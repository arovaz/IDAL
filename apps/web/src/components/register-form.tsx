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
import { registerSchema } from "@/schemas/register-schema";
import type { User } from "@/types/user";

interface RegisterResult {
  token: string;
  user: User;
}

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterForm(): JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;
  const setToken = useAuthStore((state: AuthStateSnapshot) => state.setToken);
  const setUser = useAuthStore((state: AuthStateSnapshot) => state.setUser);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", fullName: "", title: "" }
  });
  const mutation = useMutation<RegisterResult, Error, RegisterFormValues>({
    mutationFn: async (values: RegisterFormValues): Promise<RegisterResult> => {
      await apiClient.registerUser({ email: values.email, password: values.password, fullName: values.fullName, title: values.title });
      const tokenResponse = await apiClient.loginUser({ email: values.email, password: values.password });
      const user = await apiClient.getCurrentUser(tokenResponse.accessToken);
      return { token: tokenResponse.accessToken, user };
    },
    onSuccess: (result: RegisterResult) => {
      setToken(result.token);
      setUser(result.user);
      router.push("/dashboard");
    },
    onError: (error: Error) => {
      setErrorMessage(error.message);
      logClientError({ error, context: "register" });
    }
  });
  const handleSubmit = (values: RegisterFormValues): void => {
    setErrorMessage(null);
    mutation.mutate(values);
  };
  return (
    <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
      <FormField label={t("auth.fullNameLabel")} htmlFor="fullName" error={form.formState.errors.fullName?.message}>
        <input id="fullName" type="text" autoComplete="name" {...form.register("fullName")} />
      </FormField>
      <FormField label={t("auth.titleLabel")} htmlFor="title" error={form.formState.errors.title?.message}>
        <input id="title" type="text" autoComplete="organization-title" {...form.register("title")} />
      </FormField>
      <FormField label={t("auth.emailLabel")} htmlFor="email" error={form.formState.errors.email?.message}>
        <input id="email" type="email" autoComplete="email" {...form.register("email")} />
      </FormField>
      <FormField label={t("auth.passwordLabel")} htmlFor="password" error={form.formState.errors.password?.message}>
        <input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
      </FormField>
      {errorMessage ? <small style={{ color: "#b34b2f" }}>{errorMessage}</small> : null}
      <Button type="submit" variant="primary" disabled={mutation.isPending}>
        {mutation.isPending ? t("auth.loading") : t("auth.registerButton")}
      </Button>
    </form>
  );
}
