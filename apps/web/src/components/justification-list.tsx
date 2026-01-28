"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { MouseEvent } from "react";
import { useMemo, useState } from "react";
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
import { StatusBadge } from "@/components/status-badge";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { formatDate } from "@/lib/format-date";
import { logClientError } from "@/lib/log-client-error";
import { justificationSchema } from "@/schemas/justification-schema";
import type { Aspect } from "@/types/aspect";
import type { Enterprise } from "@/types/enterprise";
import type { Justification } from "@/types/justification";
import type { PointParameter } from "@/types/point-parameter";

type JustificationFormValues = z.infer<typeof justificationSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

const DEFAULT_VALUES: JustificationFormValues = {
  enterpriseId: "",
  regParameterId: "",
  aspectId: "",
  collectedAt: "",
  justification: "",
  costCenter: "",
  parameter: ""
};

function getStatusVariant(status: string | null | undefined): "active" | "warning" | "danger" | "neutral" {
  if (status === "Justificado") {
    return "active";
  }
  if (!status || status === "Pendente") {
    return "warning";
  }
  return "neutral";
}

export function JustificationList(): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [editingJustification, setEditingJustification] = useState<Justification | null>(null);
  const form = useForm<JustificationFormValues>({
    resolver: zodResolver(justificationSchema),
    defaultValues: DEFAULT_VALUES
  });
  const listQuery = useQuery<Justification[]>({
    queryKey: ["justifications"],
    queryFn: () => apiClient.listJustifications(token ?? ""),
    enabled: Boolean(token)
  });
  const enterpriseQuery = useQuery<Enterprise[]>({
    queryKey: ["justifications-enterprises"],
    queryFn: () => apiClient.listEnterprises(token ?? ""),
    enabled: Boolean(token)
  });
  const regParameterQuery = useQuery<PointParameter[]>({
    queryKey: ["justifications-reg-parameters"],
    queryFn: () => apiClient.listRegParameters(token ?? ""),
    enabled: Boolean(token)
  });
  const aspectQuery = useQuery<Aspect[]>({
    queryKey: ["justifications-aspects"],
    queryFn: () => apiClient.listAspects(token ?? ""),
    enabled: Boolean(token)
  });
  const resetForm = (): void => {
    form.reset(DEFAULT_VALUES);
    setEditingJustification(null);
  };
  const createMutation = useMutation<Justification, Error, JustificationFormValues>({
    mutationFn: async (values: JustificationFormValues): Promise<Justification> => {
      return apiClient.createJustification(token ?? "", {
        enterpriseId: values.enterpriseId,
        regParameterId: values.regParameterId,
        aspectId: values.aspectId || undefined,
        collectedAt: values.collectedAt || undefined,
        justification: values.justification || undefined,
        costCenter: values.costCenter || undefined,
        parameter: values.parameter || undefined
      });
    },
    onSuccess: () => {
      resetForm();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "justification-create" });
    }
  });
  const updateMutation = useMutation<Justification, Error, { id: string; values: JustificationFormValues }>({
    mutationFn: async ({ id, values }: { id: string; values: JustificationFormValues }): Promise<Justification> => {
      return apiClient.updateJustification(token ?? "", id, {
        enterpriseId: values.enterpriseId,
        regParameterId: values.regParameterId,
        aspectId: values.aspectId || undefined,
        collectedAt: values.collectedAt || undefined,
        justification: values.justification || undefined,
        costCenter: values.costCenter || undefined,
        parameter: values.parameter || undefined
      });
    },
    onSuccess: () => {
      resetForm();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "justification-update" });
    }
  });
  const deleteMutation = useMutation<void, Error, Justification>({
    mutationFn: async (item: Justification): Promise<void> => apiClient.deleteJustification(token ?? "", item.id),
    onSuccess: () => {
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "justification-delete" });
    }
  });
  const enterprises: Enterprise[] = enterpriseQuery.data ?? [];
  const regParameters: PointParameter[] = regParameterQuery.data ?? [];
  const aspects: Aspect[] = aspectQuery.data ?? [];
  const enterpriseLookup = useMemo(
    () => new Map<string, Enterprise>(enterprises.map((enterprise) => [enterprise.id, enterprise])),
    [enterprises]
  );
  const regParameterLookup = useMemo(
    () => new Map<string, PointParameter>(regParameters.map((param) => [param.id, param])),
    [regParameters]
  );
  const aspectLookup = useMemo(
    () => new Map<string, Aspect>(aspects.map((aspect) => [aspect.id, aspect])),
    [aspects]
  );
  const handleSubmit = (values: JustificationFormValues): void => {
    const enterprise = enterpriseLookup.get(values.enterpriseId);
    const regParameter = regParameterLookup.get(values.regParameterId);
    const payload = {
      ...values,
      costCenter: enterprise?.idCc ?? values.costCenter,
      parameter: regParameter?.name ?? values.parameter
    };
    if (editingJustification) {
      updateMutation.mutate({ id: editingJustification.id, values: payload });
      return;
    }
    createMutation.mutate(payload);
  };
  const handleEdit = (item: Justification): void => {
    setEditingJustification(item);
    form.reset({
      enterpriseId: item.enterpriseId ?? "",
      regParameterId: item.regParameterId ?? "",
      aspectId: item.aspectId ?? "",
      collectedAt: item.collectedAt ?? "",
      justification: item.justification ?? "",
      costCenter: item.costCenter ?? "",
      parameter: item.parameter ?? ""
    });
  };
  const handleCancelEdit = (): void => {
    resetForm();
  };
  const handleDelete = (item: Justification, event: MouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    if (deleteMutation.isPending) {
      return;
    }
    if (!window.confirm(t("justifications.delete.confirm"))) {
      return;
    }
    deleteMutation.mutate(item);
  };
  const closeActionMenu = (event: MouseEvent<HTMLButtonElement>): void => {
    const details = event.currentTarget.closest("details");
    if (details) {
      details.removeAttribute("open");
    }
  };
  const isLoading = listQuery.isLoading || enterpriseQuery.isLoading || regParameterQuery.isLoading || aspectQuery.isLoading;
  const hasError = listQuery.isError || enterpriseQuery.isError || regParameterQuery.isError || aspectQuery.isError;
  const justifications: Justification[] = listQuery.data ?? [];
  const columns = [
    { id: "status", label: t("justifications.table.status") },
    { id: "enterprise", label: t("justifications.table.enterprise") },
    { id: "parameter", label: t("justifications.table.parameter") },
    { id: "aspect", label: t("justifications.table.aspect") },
    { id: "collectedAt", label: t("justifications.table.collectedAt") },
    { id: "justification", label: t("justifications.table.justification") },
    { id: "actions", label: t("general.actions") }
  ];
  const rows = justifications.map((item) => {
    const enterprise = item.enterpriseId ? enterpriseLookup.get(item.enterpriseId) : null;
    const regParameter = item.regParameterId ? regParameterLookup.get(item.regParameterId) : null;
    const aspect = item.aspectId ? aspectLookup.get(item.aspectId) : null;
    return {
      id: item.id,
      cells: [
        <StatusBadge key={`${item.id}-status`} label={item.status ?? t("justifications.status.pending")} variant={getStatusVariant(item.status)} />,
        enterprise?.name ?? "-",
        regParameter?.name ?? item.parameter ?? "-",
        aspect?.name ?? "-",
        formatDate({ value: item.collectedAt, fallback: "-" }),
        item.justification ?? "-",
        <details key={`${item.id}-actions`} className="table-actions">
          <summary>{t("general.actions")}</summary>
          <div className="table-actions-menu">
            <button
              type="button"
              onClick={(event) => {
                closeActionMenu(event);
                handleEdit(item);
              }}
            >
              {t("general.edit")}
            </button>
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={(event) => {
                closeActionMenu(event);
                handleDelete(item, event);
              }}
            >
              {t("general.delete")}
            </button>
          </div>
        </details>
      ]
    };
  });
  const isSaving = createMutation.isPending || updateMutation.isPending;
  return (
    <div className="form-grid">
      <SectionCard
        title={editingJustification ? t("justifications.form.editTitle") : t("justifications.form.title")}
        subtitle={editingJustification ? t("justifications.form.subtitle.edit") : t("justifications.form.subtitle.new")}
      >
        <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
          <div className="plan-filter-grid">
            <FormField label={t("justifications.form.enterprise")} htmlFor="justificationEnterprise" error={form.formState.errors.enterpriseId?.message}>
              <select id="justificationEnterprise" {...form.register("enterpriseId")}>
                <option value="">{t("general.select")}</option>
                {enterprises.map((enterprise) => (
                  <option key={enterprise.id} value={enterprise.id}>
                    {enterprise.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("justifications.form.regParameter")} htmlFor="justificationRegParameter" error={form.formState.errors.regParameterId?.message}>
              <select id="justificationRegParameter" {...form.register("regParameterId")}>
                <option value="">{t("general.select")}</option>
                {regParameters.map((param) => (
                  <option key={param.id} value={param.id}>
                    {param.className ? `${param.className} - ` : ""}{param.name} ({param.unit})
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("justifications.form.aspect")} htmlFor="justificationAspect" hint={t("general.optional")}>
              <select id="justificationAspect" {...form.register("aspectId")}>
                <option value="">{t("general.select")}</option>
                {aspects.map((aspect) => (
                  <option key={aspect.id} value={aspect.id}>
                    {aspect.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("justifications.form.collectedAt")} htmlFor="justificationCollectedAt" hint={t("general.optional")}>
              <input id="justificationCollectedAt" type="date" {...form.register("collectedAt")} />
            </FormField>
          </div>
          <FormField label={t("justifications.form.justification")} htmlFor="justificationText" hint={t("general.optional")}>
            <textarea id="justificationText" rows={4} {...form.register("justification")} />
          </FormField>
          <div className="settings-form-actions">
            {editingJustification ? (
              <Button type="button" variant="ghost" onClick={handleCancelEdit}>
                {t("justifications.form.cancel")}
              </Button>
            ) : null}
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving
                ? t("general.loading")
                : editingJustification
                  ? t("justifications.form.update")
                  : t("justifications.form.save")}
            </Button>
          </div>
        </form>
      </SectionCard>
      <SectionCard title={t("justifications.list.title")} subtitle={t("justifications.list.subtitle")}>
        <div className="form-grid">
          {isLoading ? <LoadingState label={t("general.loading")} /> : null}
          {hasError ? (
            <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => listQuery.refetch()} />
          ) : null}
          {!isLoading && !hasError ? (
            rows.length > 0 ? <DataTable columns={columns} rows={rows} /> : <EmptyState title={t("justifications.list.empty")} />
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
