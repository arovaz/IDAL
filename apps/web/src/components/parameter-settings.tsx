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
import { aspectSchema } from "@/schemas/aspect-schema";
import { parameterSchema } from "@/schemas/parameter-schema";
import type { Aspect } from "@/types/aspect";
import type { Parameter } from "@/types/parameter";

interface ParameterSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

type ParameterFormValues = z.infer<typeof parameterSchema>;
type AspectFormValues = z.infer<typeof aspectSchema>;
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

const DEFAULT_ASPECT_VALUES: AspectFormValues = {
  name: ""
};

type SettingsTab = "parameters" | "aspects" | "weights" | "scores";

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
  const [activeTab, setActiveTab] = useState<SettingsTab>("parameters");
  const [editingParameter, setEditingParameter] = useState<Parameter | null>(null);
  const [classSearch, setClassSearch] = useState<string>("");
  const [parameterSearch, setParameterSearch] = useState<string>("");
  const [editingAspect, setEditingAspect] = useState<Aspect | null>(null);
  const [aspectSearch, setAspectSearch] = useState<string>("");
  const form = useForm<ParameterFormValues>({
    resolver: zodResolver(parameterSchema),
    defaultValues: DEFAULT_VALUES
  });
  const aspectForm = useForm<AspectFormValues>({
    resolver: zodResolver(aspectSchema),
    defaultValues: DEFAULT_ASPECT_VALUES
  });
  const listQuery = useQuery<Parameter[]>({
    queryKey: ["settings-parameters", classSearch, parameterSearch],
    queryFn: () =>
      apiClient.listParameters(token ?? "", {
        classe: normalizeText(classSearch),
        parametro: normalizeText(parameterSearch)
      }),
    enabled: Boolean(token) && isOpen && activeTab === "parameters"
  });
  const aspectQuery = useQuery<Aspect[]>({
    queryKey: ["settings-aspects", aspectSearch],
    queryFn: () => apiClient.listAspects(token ?? ""),
    enabled: Boolean(token) && isOpen && activeTab === "aspects"
  });
  const resetForm = (): void => {
    form.reset(DEFAULT_VALUES);
    setEditingParameter(null);
  };
  const resetAspectForm = (): void => {
    aspectForm.reset(DEFAULT_ASPECT_VALUES);
    setEditingAspect(null);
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
  const createAspectMutation = useMutation<Aspect, Error, AspectFormValues>({
    mutationFn: async (values: AspectFormValues): Promise<Aspect> => {
      return apiClient.createAspect(token ?? "", { name: values.name.trim() });
    },
    onSuccess: () => {
      resetAspectForm();
      aspectQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "aspect-create" });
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
  const updateAspectMutation = useMutation<Aspect, Error, { id: string; values: AspectFormValues }>({
    mutationFn: async ({ id, values }: { id: string; values: AspectFormValues }): Promise<Aspect> => {
      return apiClient.updateAspect(token ?? "", id, { name: values.name.trim() });
    },
    onSuccess: () => {
      resetAspectForm();
      aspectQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "aspect-update" });
    }
  });
  const deleteAspectMutation = useMutation<void, Error, Aspect>({
    mutationFn: async (aspect: Aspect): Promise<void> => apiClient.deleteAspect(token ?? "", aspect.id),
    onSuccess: () => {
      aspectQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "aspect-delete" });
    }
  });
  const handleSubmit = (values: ParameterFormValues): void => {
    if (editingParameter) {
      updateMutation.mutate({ id: editingParameter.id, values });
      return;
    }
    createMutation.mutate(values);
  };
  const handleAspectSubmit = (values: AspectFormValues): void => {
    if (editingAspect) {
      updateAspectMutation.mutate({ id: editingAspect.id, values });
      return;
    }
    createAspectMutation.mutate(values);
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
  const handleEditAspect = (aspect: Aspect): void => {
    setEditingAspect(aspect);
    aspectForm.reset({ name: aspect.name ?? "" });
  };
  const handleCancelEdit = (): void => {
    resetForm();
  };
  const handleCancelAspectEdit = (): void => {
    resetAspectForm();
  };
  const handleClassSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setClassSearch(event.target.value);
  };
  const handleParameterSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setParameterSearch(event.target.value);
  };
  const handleAspectSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setAspectSearch(event.target.value);
  };
  useEffect(() => {
    if (isOpen) {
      return;
    }
    form.reset(DEFAULT_VALUES);
    setEditingParameter(null);
    setClassSearch("");
    setParameterSearch("");
    aspectForm.reset(DEFAULT_ASPECT_VALUES);
    setEditingAspect(null);
    setAspectSearch("");
    setActiveTab("parameters");
  }, [aspectForm, form, isOpen]);
  if (!isOpen) {
    return null;
  }
  const isLoading: boolean =
    (activeTab === "parameters" && listQuery.isLoading) || (activeTab === "aspects" && aspectQuery.isLoading);
  const hasError: boolean =
    (activeTab === "parameters" && listQuery.isError) || (activeTab === "aspects" && aspectQuery.isError);
  const parameters: Parameter[] = listQuery.data ?? [];
  const aspects: Aspect[] = aspectQuery.data ?? [];
  const filteredAspects = aspectSearch
    ? aspects.filter((aspect) => aspect.name.toLowerCase().includes(aspectSearch.trim().toLowerCase()))
    : aspects;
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
      <Button key={`${parameter.id}-edit`} type="button" variant="ghost" onClick={() => handleEdit(parameter)}>
        {t("parameters.actions.edit")}
      </Button>
    ]
  }));
  const aspectColumns = [
    { id: "name", label: t("aspects.form.name") },
    { id: "actions", label: t("general.actions") }
  ];
  const aspectRows = filteredAspects.map((aspect: Aspect) => ({
    id: aspect.id,
    cells: [
      aspect.name ?? "-",
      <div key={`${aspect.id}-actions`} className="settings-row-actions">
        <Button type="button" variant="ghost" onClick={() => handleEditAspect(aspect)}>
          {t("general.edit")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={deleteAspectMutation.isPending}
          onClick={() => deleteAspectMutation.mutate(aspect)}
        >
          {t("general.delete")}
        </Button>
      </div>
    ]
  }));
  const formTitle: string = editingParameter ? t("parameters.form.editTitle") : t("parameters.form.title");
  const formSubtitle: string | undefined = editingParameter ? t("parameters.form.subtitle.edit") : t("parameters.form.subtitle.new");
  const aspectFormTitle: string = editingAspect ? t("aspects.form.editTitle") : t("aspects.form.title");
  const aspectFormSubtitle: string | undefined = editingAspect ? t("aspects.form.subtitle.edit") : t("aspects.form.subtitle.new");
  const isSaving: boolean = createMutation.isPending || updateMutation.isPending;
  const isAspectSaving: boolean = createAspectMutation.isPending || updateAspectMutation.isPending;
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
        <div className="settings-tabs" role="tablist" aria-label={t("settings.title")}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "parameters"}
            data-active={activeTab === "parameters"}
            className="settings-tab"
            onClick={() => setActiveTab("parameters")}
          >
            {t("settings.tabs.parameters")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "aspects"}
            data-active={activeTab === "aspects"}
            className="settings-tab"
            onClick={() => setActiveTab("aspects")}
          >
            {t("settings.tabs.aspects")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "weights"}
            data-active={activeTab === "weights"}
            className="settings-tab"
            onClick={() => setActiveTab("weights")}
          >
            {t("settings.tabs.weights")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "scores"}
            data-active={activeTab === "scores"}
            className="settings-tab"
            onClick={() => setActiveTab("scores")}
          >
            {t("settings.tabs.scores")}
          </button>
        </div>
        <div className="settings-grid">
          {activeTab === "parameters" ? (
            <>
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
            </>
          ) : null}
          {activeTab === "aspects" ? (
            <>
              <SectionCard title={aspectFormTitle} subtitle={aspectFormSubtitle}>
                <form className="form-grid" onSubmit={aspectForm.handleSubmit(handleAspectSubmit)}>
                  <FormField
                    label={t("aspects.form.name")}
                    htmlFor="aspectName"
                    error={aspectForm.formState.errors.name?.message}
                  >
                    <input id="aspectName" type="text" {...aspectForm.register("name")} />
                  </FormField>
                  <div className="settings-form-actions">
                    {editingAspect ? (
                      <Button type="button" variant="ghost" onClick={handleCancelAspectEdit}>
                        {t("aspects.form.cancel")}
                      </Button>
                    ) : null}
                    <Button type="submit" variant="primary" disabled={isAspectSaving}>
                      {isAspectSaving
                        ? t("general.loading")
                        : editingAspect
                          ? t("aspects.form.update")
                          : t("aspects.form.save")}
                    </Button>
                  </div>
                </form>
              </SectionCard>
              <SectionCard title={t("aspects.list.title")} subtitle={t("aspects.list.subtitle")}>
                <div className="form-grid">
                  <FormField label={t("general.search")} htmlFor="aspectSearch">
                    <input id="aspectSearch" type="search" value={aspectSearch} onChange={handleAspectSearchChange} />
                  </FormField>
                  {isLoading ? <LoadingState label={t("general.loading")} /> : null}
                  {hasError ? (
                    <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => aspectQuery.refetch()} />
                  ) : null}
                  {!isLoading && !hasError ? (
                    aspectRows.length > 0 ? (
                      <DataTable columns={aspectColumns} rows={aspectRows} />
                    ) : (
                      <EmptyState title={t("aspects.list.empty")} />
                    )
                  ) : null}
                </div>
              </SectionCard>
            </>
          ) : null}
          {activeTab === "weights" || activeTab === "scores" ? (
            <SectionCard title={t("settings.placeholder.title")} subtitle={t("settings.placeholder.body")}>
              <EmptyState title={t("settings.placeholder.body")} />
            </SectionCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}
