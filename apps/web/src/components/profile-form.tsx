"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/button";
import { ErrorState } from "@/components/error-state";
import { FormField } from "@/components/form-field";
import { LoadingState } from "@/components/loading-state";
import { SectionCard } from "@/components/section-card";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { logClientError } from "@/lib/log-client-error";
import { profileSchema } from "@/schemas/profile-schema";
import type { User } from "@/types/user";

interface ProfileFormProps {
  title: string;
  subtitle: string;
}

type ProfileFormValues = z.infer<typeof profileSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

export function ProfileForm({ title, subtitle }: ProfileFormProps): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const setUser = useAuthStore((state: AuthStateSnapshot) => state.setUser);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: "", title: "" }
  });
  const userQuery = useQuery<User>({
    queryKey: ["profile"],
    queryFn: () => apiClient.getCurrentUser(token ?? ""),
    enabled: Boolean(token)
  });
  const updateMutation = useMutation<User, Error, ProfileFormValues>({
    mutationFn: async (values: ProfileFormValues): Promise<User> => {
      return apiClient.updateCurrentUser(token ?? "", { fullName: values.fullName, title: values.title });
    },
    onSuccess: (data: User) => {
      setUser(data);
      form.reset({ fullName: data.fullName ?? "", title: data.title ?? "" });
    },
    onError: (error: Error) => {
      logClientError({ error, context: "profile-update" });
    }
  });
  useEffect(() => {
    if (userQuery.data) {
      form.reset({ fullName: userQuery.data.fullName ?? "", title: userQuery.data.title ?? "" });
    }
  }, [userQuery.data, form]);
  const handleSubmit = (values: ProfileFormValues): void => {
    updateMutation.mutate(values);
  };
  if (userQuery.isLoading) {
    return <LoadingState label={t("general.loading")} />;
  }
  if (userQuery.isError) {
    return <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => userQuery.refetch()} />;
  }
  return (
    <SectionCard title={title} subtitle={subtitle}>
      <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField label={t("profile.form.fullName")} htmlFor="fullName" error={form.formState.errors.fullName?.message}>
          <input id="fullName" type="text" {...form.register("fullName")} />
        </FormField>
        <FormField label={t("profile.form.title")} htmlFor="title" hint={t("general.optional")}>
          <input id="title" type="text" {...form.register("title")} />
        </FormField>
        <Button type="submit" variant="primary" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? t("general.loading") : t("profile.form.save")}
        </Button>
      </form>
    </SectionCard>
  );
}
