"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ChangeEvent } from "react";
import { useEffect, useState } from "react";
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
import type { ConditionDocument } from "@/types/condition-document";

interface ConditionDetailProps {
  conditionId: string;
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

export function ConditionDetail({ conditionId }: ConditionDetailProps): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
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
  const detailQuery = useQuery<Condition>({
    queryKey: ["condition", conditionId],
    queryFn: () => apiClient.getCondition(token ?? "", conditionId),
    enabled: Boolean(token)
  });
  const documentsQuery = useQuery<ConditionDocument[]>({
    queryKey: ["condition-documents", conditionId],
    queryFn: () => apiClient.listConditionDocuments(token ?? "", conditionId),
    enabled: Boolean(token)
  });
  const updateMutation = useMutation<Condition, Error, ConditionFormValues>({
    mutationFn: async (values: ConditionFormValues): Promise<Condition> => {
      return apiClient.updateCondition(token ?? "", conditionId, {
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
    onSuccess: (data: Condition) => {
      form.reset({
        enterpriseId: data.enterpriseId,
        title: data.title,
        description: data.description ?? "",
        deadline: data.deadline ?? "",
        cycle: data.cycle ?? "",
        startDate: data.startDate ?? "",
        notes: data.notes ?? "",
        type: data.type ?? "",
        phase: data.phase ?? "",
        dueDate: data.dueDate ?? "",
        status: data.status,
        deliveryType: data.deliveryType ?? "",
        theme: data.theme ?? "",
        category: data.category ?? ""
      });
    },
    onError: (error: Error) => {
      logClientError({ error, context: "condition-update" });
    }
  });
  const uploadMutation = useMutation<ConditionDocument, Error, File>({
    mutationFn: async (file: File): Promise<ConditionDocument> => {
      return apiClient.uploadConditionDocument(token ?? "", conditionId, file);
    },
    onSuccess: () => {
      setSelectedFile(null);
      documentsQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "condition-upload" });
    }
  });
  useEffect(() => {
    if (detailQuery.data) {
      const data: Condition = detailQuery.data;
      form.reset({
        enterpriseId: data.enterpriseId,
        title: data.title,
        description: data.description ?? "",
        deadline: data.deadline ?? "",
        cycle: data.cycle ?? "",
        startDate: data.startDate ?? "",
        notes: data.notes ?? "",
        type: data.type ?? "",
        phase: data.phase ?? "",
        dueDate: data.dueDate ?? "",
        status: data.status,
        deliveryType: data.deliveryType ?? "",
        theme: data.theme ?? "",
        category: data.category ?? ""
      });
    }
  }, [detailQuery.data, form]);
  const handleSubmit = (values: ConditionFormValues): void => {
    updateMutation.mutate(values);
  };
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const fileList: FileList | null = event.target.files;
    const fileValue: File | null = fileList && fileList.length > 0 ? fileList[0] : null;
    setSelectedFile(fileValue);
  };
  const handleUpload = (): void => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };
  if (detailQuery.isLoading) {
    return <LoadingState label={t("general.loading")} />;
  }
  if (detailQuery.isError) {
    return <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => detailQuery.refetch()} />;
  }
  const documents: ConditionDocument[] = documentsQuery.data ?? [];
  const columns = [
    { id: "file", label: t("conditions.documents.title") },
    { id: "uploadedAt", label: t("general.uploadedAt") }
  ];
  const rows = documents.map((document: ConditionDocument) => ({
    id: document.id,
    cells: [document.fileName, formatDate({ value: document.uploadedAt })]
  }));
  const statusLabel: string = getConditionStatusLabel(detailQuery.data?.status ?? "active", t);
  const statusVariant: "active" | "warning" | "danger" | "neutral" = getConditionStatusVariant(detailQuery.data?.status ?? "active");
  return (
    <div className="form-grid">
      <SectionCard title={t("conditions.detail.title")} subtitle={t("conditions.detail.subtitle")}>
        <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
          <input type="hidden" {...form.register("enterpriseId")} />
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
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <Button type="submit" variant="primary" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? t("general.loading") : t("conditions.form.update")}
            </Button>
            <StatusBadge label={statusLabel} variant={statusVariant} />
          </div>
        </form>
      </SectionCard>
      <SectionCard title={t("conditions.documents.title")} subtitle={t("conditions.documents.empty")}>
        <div className="form-grid">
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <input type="file" onChange={handleFileChange} />
            <Button type="button" variant="secondary" onClick={handleUpload} disabled={!selectedFile || uploadMutation.isPending}>
              {uploadMutation.isPending ? t("general.loading") : t("conditions.documents.upload")}
            </Button>
          </div>
          {documentsQuery.isLoading ? <LoadingState label={t("general.loading")} /> : null}
          {documentsQuery.isError ? (
            <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => documentsQuery.refetch()} />
          ) : null}
          {!documentsQuery.isLoading && !documentsQuery.isError ? (
            rows.length > 0 ? <DataTable columns={columns} rows={rows} /> : <EmptyState title={t("conditions.documents.empty")} />
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
