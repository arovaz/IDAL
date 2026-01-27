"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { logClientError } from "@/lib/log-client-error";
import { parameterSchema } from "@/schemas/parameter-schema";
import type { Parameter } from "@/types/parameter";

interface ParameterSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

type ParameterFormValues = z.infer<typeof parameterSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

const DEFAULT_VALUES: ParameterFormValues = {
  name: "",
  className: "",
  value: "",
  unit: "",
  sign: "",
  condition: "",
  conditionValue: ""
};

function normalizeText(value: string | undefined): string | undefined {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : undefined;
}

function parseOptionalNumber(value: string | undefined): number | undefined {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) {
    return undefined;
  }
  const parsed = Number(trimmed.replace(",", "."));
  return Number.isNaN(parsed) ? undefined : parsed;
}

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "-";
  }
  return value.toString();
}

function getInputValue(value: string | null | undefined): string {
  return value ?? "";
}

export function ParameterSettings({ isOpen, onClose }: ParameterSettingsProps): JSX.Element | null {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [editingParameter, setEditingParameter] = useState<Parameter | null>(null);
  const [classSearch, setClassSearch] = useState<string>("");
  const [parameterSearch, setParameterSearch] = useState<string>("");
  const form = useForm<ParameterFormValues>({
    resolver: zodResolver(parameterSchema),
    defaultValues: DEFAULT_VALUES
  });
  const listQuery = useQuery<Parameter[]>({
    queryKey: ["settings-parameters", classSearch, parameterSearch],
    queryFn: () =>
      apiClient.listParameters(token ?? "", {
        classe: normalizeText(classSearch),
        parametro: normalizeText(parameterSearch)
      }),
    enabled: Boolean(token) && isOpen
  });
  const resetForm = (): void => {
    form.reset(DEFAULT_VALUES);
    setEditingParameter(null);
  };
  const createMutation = useMutation<Parameter, Error, ParameterFormValues>({
    mutationFn: async (values: ParameterFormValues): Promise<Parameter> => {
      return apiClient.createParameter(token ?? "", {
        name: values.name.trim(),
        className: normalizeText(values.className),
        value: parseOptionalNumber(values.value),
        unit: normalizeText(values.unit),
        sign: normalizeText(values.sign),
        condition: normalizeText(values.condition),
        conditionValue: parseOptionalNumber(values.conditionValue)
      });
    },
    onSuccess: () => {
      resetForm();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "parameter-create" });
    }
  });
  const updateMutation = useMutation<Parameter, Error, { id: string; values: ParameterFormValues }>({
    mutationFn: async ({ id, values }: { id: string; values: ParameterFormValues }): Promise<Parameter> => {
      return apiClient.updateParameter(token ?? "", id, {
        name: values.name.trim(),
        className: normalizeText(values.className),
        value: parseOptionalNumber(values.value),
        unit: normalizeText(values.unit),
        sign: normalizeText(values.sign),
        condition: normalizeText(values.condition),
        conditionValue: parseOptionalNumber(values.conditionValue)
      });
    },
    onSuccess: () => {
      resetForm();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "parameter-update" });
    }
  });
  const handleSubmit = (values: ParameterFormValues): void => {
    if (editingParameter) {
      updateMutation.mutate({ id: editingParameter.id, values });
      return;
    }
    createMutation.mutate(values);
  };
  const handleEdit = (parameter: Parameter): void => {
    setEditingParameter(parameter);
    form.reset({
      name: parameter.name ?? "",
      className: getInputValue(parameter.className),
      value: parameter.value === null || parameter.value === undefined ? "" : parameter.value.toString(),
      unit: getInputValue(parameter.unit),
      sign: getInputValue(parameter.sign),
      condition: getInputValue(parameter.condition),
      conditionValue: parameter.conditionValue === null || parameter.conditionValue === undefined ? "" : parameter.conditionValue.toString()
    });
  };
  const handleCancelEdit = (): void => {
    resetForm();
  };
  const handleClassSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setClassSearch(event.target.value);
  };
  const handleParameterSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setParameterSearch(event.target.value);
  };
  useEffect(() => {
    if (isOpen) {
      return;
    }
    form.reset(DEFAULT_VALUES);
    setEditingParameter(null);
    setClassSearch("");
    setParameterSearch("");
  }, [form, isOpen]);
  if (!isOpen) {
    return null;
  }
  const isLoading: boolean = listQuery.isLoading;
  const hasError: boolean = listQuery.isError;
  const parameters: Parameter[] = listQuery.data ?? [];
  const columns = [
    { id: "class", label: t("parameters.table.class") },
    { id: "parameter", label: t("parameters.table.parameter") },
    { id: "value", label: t("parameters.table.value") },
    { id: "unit", label: t("parameters.form.unit") },
    { id: "sign", label: t("parameters.form.sign") },
    { id: "condition", label: t("parameters.form.condition") },
    { id: "conditionValue", label: t("parameters.form.conditionValue") },
    { id: "actions", label: t("general.actions") }
  ];
  const rows = parameters.map((parameter: Parameter) => ({
    id: parameter.id,
    cells: [
      parameter.className ?? "-",
      parameter.name ?? "-",
      formatNumber(parameter.value),
      parameter.unit ?? "-",
      parameter.sign ?? "-",
      parameter.condition ?? "-",
      formatNumber(parameter.conditionValue),
      <Button
        key={`${parameter.id}-edit`}
        type="button"
        variant="ghost"
        onClick={() => handleEdit(parameter)}
      >
        {t("parameters.actions.edit")}
      </Button>
    ]
  }));
  const formTitle: string = editingParameter ? t("parameters.form.editTitle") : t("parameters.form.title");
  const formSubtitle: string | undefined = editingParameter ? t("parameters.form.subtitle.edit") : t("parameters.form.subtitle.new");
  const isSaving: boolean = createMutation.isPending || updateMutation.isPending;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal-card settings-modal">
        <header className="modal-header">
          <div>
            <h3 id="settings-title">{t("settings.title")}</h3>
            <p>{t("settings.subtitle")}</p>
          </div>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("settings.close")}
          </Button>
        </header>
        <div className="settings-grid">
          <SectionCard title={formTitle} subtitle={formSubtitle}>
            <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
              <div className="settings-form-grid">
                <FormField label={t("parameters.form.name")} htmlFor="name" error={form.formState.errors.name?.message}>
                  <input id="name" type="text" {...form.register("name")} />
                </FormField>
                <FormField label={t("parameters.form.class")} htmlFor="className" hint={t("general.optional")}>
                  <input id="className" type="text" {...form.register("className")} />
                </FormField>
                <FormField label={t("parameters.form.value")} htmlFor="value" hint={t("general.optional")}>
                  <input id="value" type="number" step="0.01" {...form.register("value")} />
                </FormField>
                <FormField label={t("parameters.form.unit")} htmlFor="unit" hint={t("general.optional")}>
                  <input id="unit" type="text" {...form.register("unit")} />
                </FormField>
                <FormField label={t("parameters.form.sign")} htmlFor="sign" hint={t("general.optional")}>
                  <input id="sign" type="text" {...form.register("sign")} />
                </FormField>
                <FormField label={t("parameters.form.condition")} htmlFor="condition" hint={t("general.optional")}>
                  <input id="condition" type="text" {...form.register("condition")} />
                </FormField>
                <FormField label={t("parameters.form.conditionValue")} htmlFor="conditionValue" hint={t("general.optional")}>
                  <input id="conditionValue" type="number" step="0.01" {...form.register("conditionValue")} />
                </FormField>
              </div>
              <div className="settings-form-actions">
                {editingParameter ? (
                  <Button type="button" variant="ghost" onClick={handleCancelEdit}>
                    {t("parameters.form.cancel")}
                  </Button>
                ) : null}
                <Button type="submit" variant="primary" disabled={isSaving}>
                  {isSaving
                    ? t("general.loading")
                    : editingParameter
                      ? t("parameters.form.update")
                      : t("parameters.form.save")}
                </Button>
              </div>
            </form>
          </SectionCard>
          <SectionCard title={t("parameters.list.title")} subtitle={t("parameters.list.subtitle")}>
            <div className="form-grid">
              <div className="modal-search-grid">
                <FormField label={t("parameters.search.class")} htmlFor="parameterClassSearch">
                  <input
                    id="parameterClassSearch"
                    type="search"
                    value={classSearch}
                    onChange={handleClassSearchChange}
                  />
                </FormField>
                <FormField label={t("parameters.search.parameter")} htmlFor="parameterNameSearch">
                  <input
                    id="parameterNameSearch"
                    type="search"
                    value={parameterSearch}
                    onChange={handleParameterSearchChange}
                  />
                </FormField>
              </div>
              {isLoading ? <LoadingState label={t("general.loading")} /> : null}
              {hasError ? (
                <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => listQuery.refetch()} />
              ) : null}
              {!isLoading && !hasError ? (
                rows.length > 0 ? (
                  <div className="table-scroll">
                    <DataTable columns={columns} rows={rows} />
                  </div>
                ) : (
                  <EmptyState title={t("parameters.list.empty")} />
                )
              ) : null}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
