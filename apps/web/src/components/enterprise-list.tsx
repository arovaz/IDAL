"use client";

import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/button";
import { DataTable } from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { FormField } from "@/components/form-field";
import { LoadingState } from "@/components/loading-state";
import { SectionCard } from "@/components/section-card";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { formatDate } from "@/lib/format-date";
import { logClientError } from "@/lib/log-client-error";
import { enterpriseSchema } from "@/schemas/enterprise-schema";
import type { Enterprise } from "@/types/enterprise";

interface EnterpriseListResult {
  enterprises: Enterprise[];
}

type EnterpriseFormValues = z.infer<typeof enterpriseSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

export function EnterpriseList(): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [searchValue, setSearchValue] = useState<string>("");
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
  const listQuery = useQuery<EnterpriseListResult>({
    queryKey: ["enterprises"],
    queryFn: async (): Promise<EnterpriseListResult> => {
      const enterprises = await apiClient.listEnterprises(token ?? "");
      return { enterprises };
    },
    enabled: Boolean(token)
  });
  const createMutation = useMutation<Enterprise, Error, EnterpriseFormValues>({
    mutationFn: async (values: EnterpriseFormValues): Promise<Enterprise> => {
      return apiClient.createEnterprise(token ?? "", {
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
    onSuccess: () => {
      form.reset();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "enterprise-create" });
    }
  });
  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: async (enterpriseId: string): Promise<void> => {
      await apiClient.deleteEnterprise(token ?? "", enterpriseId);
    },
    onSuccess: () => {
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "enterprise-delete" });
    }
  });
  const handleSubmit = (values: EnterpriseFormValues): void => {
    createMutation.mutate(values);
  };
  const handleDelete = (enterpriseId: string): void => {
    const hasConfirmation: boolean = window.confirm(t("general.confirmDeleteEnterprise"));
    if (hasConfirmation) {
      deleteMutation.mutate(enterpriseId);
    }
  };
  const isLoading: boolean = listQuery.isLoading;
  const hasError: boolean = listQuery.isError;
  const enterprises: Enterprise[] = listQuery.data?.enterprises ?? [];
  const normalizedSearch: string = searchValue.trim().toLowerCase();
  const filteredEnterprises: Enterprise[] = normalizedSearch
    ? enterprises.filter((enterprise: Enterprise) => {
      const searchable: string = [
        enterprise.name,
        enterprise.idCc ?? "",
        enterprise.subEnterprise ?? "",
        enterprise.processNumber ?? "",
        enterprise.licenseCertificateNumber ?? "",
        enterprise.seiProcessNumber ?? "",
        enterprise.state ?? ""
      ]
        .join(" ")
        .toLowerCase();
        return searchable.includes(normalizedSearch);
      })
    : enterprises;
  const columns = [
    { id: "name", label: t("enterprises.form.name") },
    { id: "subEnterprise", label: t("enterprises.form.subEnterprise") },
    { id: "idCc", label: t("enterprises.form.idCc") },
    { id: "licenseDueDate", label: t("enterprises.form.licenseDueDate") },
    { id: "actions", label: t("enterprises.list.actions") }
  ];
  const rows = filteredEnterprises.map((enterprise: Enterprise) => ({
    id: enterprise.id,
    cells: [
      enterprise.name,
      enterprise.subEnterprise ?? "-",
      enterprise.idCc ?? "-",
      formatDate({ value: enterprise.licenseDueDate, fallback: "-" }),
      <div key={`${enterprise.id}-actions`} style={{ display: "flex", gap: "8px" }}>
        <Link href={`/empreendimentos/${enterprise.id}`}>
          <Button type="button" variant="secondary">
            {t("general.details")}
          </Button>
        </Link>
        <Button type="button" variant="ghost" onClick={() => handleDelete(enterprise.id)}>
          {t("enterprises.form.delete")}
        </Button>
      </div>
    ]
  }));
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setSearchValue(event.target.value);
  };
  return (
    <div className="form-grid">
      <SectionCard title={t("enterprises.new")} subtitle={t("enterprises.subtitle")}>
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
          <Button type="submit" variant="primary" disabled={createMutation.isPending}>
            {createMutation.isPending ? t("general.loading") : t("enterprises.form.save")}
          </Button>
        </form>
      </SectionCard>
      <SectionCard title={t("enterprises.title")} subtitle={t("enterprises.subtitle")}>
        <div className="form-grid">
          <FormField label={t("general.search")} htmlFor="enterpriseSearch">
            <input
              id="enterpriseSearch"
              type="search"
              value={searchValue}
              placeholder={t("enterprises.search.placeholder")}
              onChange={handleSearchChange}
            />
          </FormField>
          {isLoading ? <LoadingState label={t("general.loading")} /> : null}
          {hasError ? (
            <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => listQuery.refetch()} />
          ) : null}
          {!isLoading && !hasError ? (
            rows.length > 0 ? <DataTable columns={columns} rows={rows} /> : <EmptyState title={t("enterprises.list.empty")} />
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
