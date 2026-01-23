"use client";

import Link from "next/link";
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
import { enterpriseSchema } from "@/schemas/enterprise-schema";
import type { Enterprise } from "@/types/enterprise";

interface EnterpriseDetailProps {
  enterpriseId: string;
}

type EnterpriseFormValues = z.infer<typeof enterpriseSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

export function EnterpriseDetail({ enterpriseId }: EnterpriseDetailProps): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const form = useForm<EnterpriseFormValues>({
    resolver: zodResolver(enterpriseSchema),
    defaultValues: {
      name: "",
      idCc: "",
      subEnterprise: "",
      processNumber: "",
      licenseCertificateNumber: "",
      licenseGrantedAt: "",
      licenseValidity: "",
      seiProcessNumber: "",
      renewalDate: "",
      renewalNumber: "",
      wasRenewed: "",
      licenseDueDate: "",
      state: ""
    }
  });
  const detailQuery = useQuery<Enterprise>({
    queryKey: ["enterprise", enterpriseId],
    queryFn: () => apiClient.getEnterprise(token ?? "", enterpriseId),
    enabled: Boolean(token)
  });
  const updateMutation = useMutation<Enterprise, Error, EnterpriseFormValues>({
    mutationFn: async (values: EnterpriseFormValues): Promise<Enterprise> => {
      return apiClient.updateEnterprise(token ?? "", enterpriseId, {
        name: values.name,
        idCc: values.idCc,
        subEnterprise: values.subEnterprise,
        processNumber: values.processNumber,
        licenseCertificateNumber: values.licenseCertificateNumber,
        licenseGrantedAt: values.licenseGrantedAt,
        licenseValidity: values.licenseValidity,
        seiProcessNumber: values.seiProcessNumber,
        renewalDate: values.renewalDate,
        renewalNumber: values.renewalNumber,
        wasRenewed: values.wasRenewed,
        licenseDueDate: values.licenseDueDate,
        state: values.state
      });
    },
    onSuccess: (data: Enterprise) => {
      form.reset({
        name: data.name,
        idCc: data.idCc ?? "",
        subEnterprise: data.subEnterprise ?? "",
        processNumber: data.processNumber ?? "",
        licenseCertificateNumber: data.licenseCertificateNumber ?? "",
        licenseGrantedAt: data.licenseGrantedAt ?? "",
        licenseValidity: data.licenseValidity?.toString() ?? "",
        seiProcessNumber: data.seiProcessNumber ?? "",
        renewalDate: data.renewalDate ?? "",
        renewalNumber: data.renewalNumber?.toString() ?? "",
        wasRenewed: data.wasRenewed ?? "",
        licenseDueDate: data.licenseDueDate ?? "",
        state: data.state ?? ""
      });
    },
    onError: (error: Error) => {
      logClientError({ error, context: "enterprise-update" });
    }
  });
  useEffect(() => {
    if (detailQuery.data) {
      const data: Enterprise = detailQuery.data;
      form.reset({
        name: data.name,
        idCc: data.idCc ?? "",
        subEnterprise: data.subEnterprise ?? "",
        processNumber: data.processNumber ?? "",
        licenseCertificateNumber: data.licenseCertificateNumber ?? "",
        licenseGrantedAt: data.licenseGrantedAt ?? "",
        licenseValidity: data.licenseValidity?.toString() ?? "",
        seiProcessNumber: data.seiProcessNumber ?? "",
        renewalDate: data.renewalDate ?? "",
        renewalNumber: data.renewalNumber?.toString() ?? "",
        wasRenewed: data.wasRenewed ?? "",
        licenseDueDate: data.licenseDueDate ?? "",
        state: data.state ?? ""
      });
    }
  }, [detailQuery.data, form]);
  const handleSubmit = (values: EnterpriseFormValues): void => {
    updateMutation.mutate(values);
  };
  if (detailQuery.isLoading) {
    return <LoadingState label={t("general.loading")} />;
  }
  if (detailQuery.isError) {
    return <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => detailQuery.refetch()} />;
  }
  return (
    <SectionCard title={t("enterprises.detail.title")} subtitle={t("enterprises.detail.subtitle")}>
      <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField label={t("enterprises.form.name")} htmlFor="name" error={form.formState.errors.name?.message}>
          <input id="name" type="text" {...form.register("name")} />
        </FormField>
        <FormField label={t("enterprises.form.idCc")} htmlFor="idCc" hint={t("general.optional")}>
          <input id="idCc" type="text" {...form.register("idCc")} />
        </FormField>
        <FormField label={t("enterprises.form.subEnterprise")} htmlFor="subEnterprise" hint={t("general.optional")}>
          <input id="subEnterprise" type="text" {...form.register("subEnterprise")} />
        </FormField>
        <FormField label={t("enterprises.form.licenseDueDate")} htmlFor="licenseDueDate" hint={t("general.optional")}>
          <input id="licenseDueDate" type="date" {...form.register("licenseDueDate")} />
        </FormField>
        <FormField label={t("enterprises.form.state")} htmlFor="state" hint={t("general.optional")}>
          <input id="state" type="text" maxLength={2} {...form.register("state")} />
        </FormField>
        <FormField label={t("enterprises.form.processNumber")} htmlFor="processNumber" hint={t("general.optional")}>
          <input id="processNumber" type="text" {...form.register("processNumber")} />
        </FormField>
        <FormField label={t("enterprises.form.licenseCertificateNumber")} htmlFor="licenseCertificateNumber" hint={t("general.optional")}>
          <input id="licenseCertificateNumber" type="text" {...form.register("licenseCertificateNumber")} />
        </FormField>
        <FormField label={t("enterprises.form.licenseGrantedAt")} htmlFor="licenseGrantedAt" hint={t("general.optional")}>
          <input id="licenseGrantedAt" type="date" {...form.register("licenseGrantedAt")} />
        </FormField>
        <FormField label={t("enterprises.form.licenseValidity")} htmlFor="licenseValidity" hint={t("general.optional")}>
          <input id="licenseValidity" type="number" {...form.register("licenseValidity")} />
        </FormField>
        <FormField label={t("enterprises.form.seiProcessNumber")} htmlFor="seiProcessNumber" hint={t("general.optional")}>
          <input id="seiProcessNumber" type="text" {...form.register("seiProcessNumber")} />
        </FormField>
        <FormField label={t("enterprises.form.renewalDate")} htmlFor="renewalDate" hint={t("general.optional")}>
          <input id="renewalDate" type="date" {...form.register("renewalDate")} />
        </FormField>
        <FormField label={t("enterprises.form.renewalNumber")} htmlFor="renewalNumber" hint={t("general.optional")}>
          <input id="renewalNumber" type="number" step="0.01" {...form.register("renewalNumber")} />
        </FormField>
        <FormField label={t("enterprises.form.wasRenewed")} htmlFor="wasRenewed" hint={t("general.optional")}>
          <input id="wasRenewed" type="text" {...form.register("wasRenewed")} />
        </FormField>
        <div style={{ display: "flex", gap: "12px" }}>
          <Button type="submit" variant="primary" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? t("general.loading") : t("enterprises.form.update")}
          </Button>
          <Link href="/empreendimentos">
            <Button type="button" variant="secondary">
              {t("general.back")}
            </Button>
          </Link>
        </div>
      </form>
    </SectionCard>
  );
}
