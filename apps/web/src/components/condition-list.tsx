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
import { StatusBadge } from "@/components/status-badge";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { formatDate } from "@/lib/format-date";
import { logClientError } from "@/lib/log-client-error";
import { conditionSchema } from "@/schemas/condition-schema";
import type { Condition } from "@/types/condition";
import type { Enterprise } from "@/types/enterprise";

interface ConditionListResult {
  conditions: Condition[];
  enterprises: Enterprise[];
}

type ConditionFormValues = z.infer<typeof conditionSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

function getConditionStatusLabel(status: Condition["status"], t: (key: string) => string): string {
  if (status === "completed") {
    return t("status.completed");
  }
  if (status === "inactive") {
    return t("status.inactive");
  }
  return t("status.active");
}

function getConditionStatusVariant(status: Condition["status"]): "active" | "warning" | "danger" | "neutral" {
  if (status === "completed") {
    return "active";
  }
  if (status === "inactive") {
    return "neutral";
  }
  return "warning";
}

export function ConditionList(): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [searchValue, setSearchValue] = useState<string>("");
  const form = useForm<ConditionFormValues>({
    resolver: zodResolver(conditionSchema),
    defaultValues: {
      enterpriseId: "",
      title: "",
      description: "",
      deadline: "",
      cycle: "",
      startDate: "",
      notes: "",
      type: "",
      phase: "",
      dueDate: "",
      status: "active",
      deliveryType: "",
      theme: "",
      category: ""
    }
  });
  const listQuery = useQuery<ConditionListResult>({
    queryKey: ["conditions", "enterprises"],
    queryFn: async (): Promise<ConditionListResult> => {
      const [conditions, enterprises] = await Promise.all([
        apiClient.listConditions(token ?? ""),
        apiClient.listEnterprises(token ?? "")
      ]);
      return { conditions, enterprises };
    },
    enabled: Boolean(token)
  });
  const createMutation = useMutation<Condition, Error, ConditionFormValues>({
    mutationFn: async (values: ConditionFormValues): Promise<Condition> => {
      return apiClient.createCondition(token ?? "", {
        enterpriseId: values.enterpriseId,
        title: values.title,
        description: values.description,
        deadline: values.deadline,
        cycle: values.cycle,
        startDate: values.startDate,
        notes: values.notes,
        type: values.type,
        phase: values.phase,
        dueDate: values.dueDate,
        status: values.status,
        deliveryType: values.deliveryType,
        theme: values.theme,
        category: values.category
      });
    },
    onSuccess: () => {
      form.reset();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "condition-create" });
    }
  });
  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: async (conditionId: string): Promise<void> => {
      await apiClient.deleteCondition(token ?? "", conditionId);
    },
    onSuccess: () => {
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "condition-delete" });
    }
  });
  const handleSubmit = (values: ConditionFormValues): void => {
    createMutation.mutate(values);
  };
  const handleDelete = (conditionId: string): void => {
    const hasConfirmation: boolean = window.confirm(t("general.confirmDeleteCondition"));
    if (hasConfirmation) {
      deleteMutation.mutate(conditionId);
    }
  };
  const isLoading: boolean = listQuery.isLoading;
  const hasError: boolean = listQuery.isError;
  const conditions: Condition[] = listQuery.data?.conditions ?? [];
  const enterprises: Enterprise[] = listQuery.data?.enterprises ?? [];
  const enterpriseLookup = new Map<string, string>(enterprises.map((enterprise: Enterprise) => [enterprise.id, enterprise.name]));
  const normalizedSearch: string = searchValue.trim().toLowerCase();
  const filteredConditions: Condition[] = normalizedSearch
    ? conditions.filter((condition: Condition) => {
        const enterpriseName: string = enterpriseLookup.get(condition.enterpriseId) ?? "";
        const searchable: string = [condition.title, condition.phase ?? "", enterpriseName].join(" ").toLowerCase();
        return searchable.includes(normalizedSearch);
      })
    : conditions;
  const columns = [
    { id: "title", label: t("conditions.form.title") },
    { id: "enterprise", label: t("conditions.form.enterprise") },
    { id: "dueDate", label: t("conditions.form.dueDate") },
    { id: "status", label: t("conditions.form.status") },
    { id: "actions", label: t("enterprises.list.actions") }
  ];
  const rows = filteredConditions.map((condition: Condition) => {
    const enterpriseName: string = enterpriseLookup.get(condition.enterpriseId) ?? "-";
    return {
      id: condition.id,
      cells: [
        condition.title,
        enterpriseName,
        formatDate({ value: condition.dueDate, fallback: "-" }),
        <StatusBadge
          key={`${condition.id}-status`}
          label={getConditionStatusLabel(condition.status, t)}
          variant={getConditionStatusVariant(condition.status)}
        />,
        <div key={`${condition.id}-actions`} style={{ display: "flex", gap: "8px" }}>
          <Link href={`/condicionantes/${condition.id}`}>
            <Button type="button" variant="secondary">
              {t("general.details")}
            </Button>
          </Link>
          <Button type="button" variant="ghost" onClick={() => handleDelete(condition.id)}>
            {t("conditions.form.delete")}
          </Button>
        </div>
      ]
    };
  });
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setSearchValue(event.target.value);
  };
  return (
    <div className="form-grid">
      <SectionCard title={t("conditions.new")} subtitle={t("conditions.subtitle")}>
        <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField label={t("conditions.form.enterprise")} htmlFor="enterpriseId" error={form.formState.errors.enterpriseId?.message}>
            <select id="enterpriseId" {...form.register("enterpriseId")}>
              <option value="">{t("general.select")}</option>
              {enterprises.map((enterprise: Enterprise) => (
                <option key={enterprise.id} value={enterprise.id}>
                  {enterprise.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label={t("conditions.form.title")} htmlFor="title" error={form.formState.errors.title?.message}>
            <input id="title" type="text" {...form.register("title")} />
          </FormField>
          <FormField label={t("conditions.form.description")} htmlFor="description" hint={t("general.optional")}>
            <textarea id="description" rows={3} {...form.register("description")} />
          </FormField>
          <FormField label={t("conditions.form.deadline")} htmlFor="deadline" hint={t("general.optional")}>
            <input id="deadline" type="text" {...form.register("deadline")} />
          </FormField>
          <FormField label={t("conditions.form.cycle")} htmlFor="cycle" hint={t("general.optional")}>
            <input id="cycle" type="text" {...form.register("cycle")} />
          </FormField>
          <FormField label={t("conditions.form.startDate")} htmlFor="startDate" hint={t("general.optional")}>
            <input id="startDate" type="date" {...form.register("startDate")} />
          </FormField>
          <FormField label={t("conditions.form.type")} htmlFor="type" hint={t("general.optional")}>
            <input id="type" type="text" {...form.register("type")} />
          </FormField>
          <FormField label={t("conditions.form.phase")} htmlFor="phase" hint={t("general.optional")}>
            <input id="phase" type="text" {...form.register("phase")} />
          </FormField>
          <FormField label={t("conditions.form.dueDate")} htmlFor="dueDate" hint={t("general.optional")}>
            <input id="dueDate" type="date" {...form.register("dueDate")} />
          </FormField>
          <FormField label={t("conditions.form.status")} htmlFor="status">
            <select id="status" {...form.register("status")}>
              <option value="active">{t("status.active")}</option>
              <option value="completed">{t("status.completed")}</option>
              <option value="inactive">{t("status.inactive")}</option>
            </select>
          </FormField>
          <FormField label={t("conditions.form.deliveryType")} htmlFor="deliveryType" hint={t("general.optional")}>
            <input id="deliveryType" type="text" {...form.register("deliveryType")} />
          </FormField>
          <FormField label={t("conditions.form.theme")} htmlFor="theme" hint={t("general.optional")}>
            <input id="theme" type="text" {...form.register("theme")} />
          </FormField>
          <FormField label={t("conditions.form.category")} htmlFor="category" hint={t("general.optional")}>
            <input id="category" type="text" {...form.register("category")} />
          </FormField>
          <FormField label={t("conditions.form.notes")} htmlFor="notes" hint={t("general.optional")}>
            <textarea id="notes" rows={3} {...form.register("notes")} />
          </FormField>
          <Button type="submit" variant="primary" disabled={createMutation.isPending}>
            {createMutation.isPending ? t("general.loading") : t("conditions.form.save")}
          </Button>
        </form>
      </SectionCard>
      <SectionCard title={t("conditions.title")} subtitle={t("conditions.subtitle")}>
        <div className="form-grid">
          <FormField label={t("general.search")} htmlFor="conditionSearch">
            <input
              id="conditionSearch"
              type="search"
              value={searchValue}
              placeholder={t("conditions.search.placeholder")}
              onChange={handleSearchChange}
            />
          </FormField>
          {isLoading ? <LoadingState label={t("general.loading")} /> : null}
          {hasError ? (
            <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => listQuery.refetch()} />
          ) : null}
          {!isLoading && !hasError ? (
            rows.length > 0 ? <DataTable columns={columns} rows={rows} /> : <EmptyState title={t("conditions.list.empty")} />
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
