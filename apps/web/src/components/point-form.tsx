"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ChangeEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/button";
import { DataTable } from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { FormField } from "@/components/form-field";
import { LoadingState } from "@/components/loading-state";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { logClientError } from "@/lib/log-client-error";
import { pointSchema } from "@/schemas/point-schema";
import type { Enterprise } from "@/types/enterprise";
import type { Parameter } from "@/types/parameter";
import type { Point } from "@/types/point";
import type { PointParameter } from "@/types/point-parameter";
import type { SubEnterprise } from "@/types/sub-enterprise";

type PointFormValues = z.infer<typeof pointSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

export function PointForm(): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [createdPoint, setCreatedPoint] = useState<Point | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [classSearch, setClassSearch] = useState<string>("");
  const [parameterSearch, setParameterSearch] = useState<string>("");
  const [selectedParameterIds, setSelectedParameterIds] = useState<Set<string>>(new Set());
  const form = useForm<PointFormValues>({
    resolver: zodResolver(pointSchema),
    defaultValues: {
      enterpriseId: "",
      subEnterpriseId: "",
      name: "",
      startDate: "",
      endDate: "",
      frequency: "",
      reportPeriod: ""
    }
  });
  const enterpriseQuery = useQuery<Enterprise[]>({
    queryKey: ["enterprises"],
    queryFn: async (): Promise<Enterprise[]> => apiClient.listEnterprises(token ?? ""),
    enabled: Boolean(token)
  });
  const selectedEnterpriseId: string = form.watch("enterpriseId");
  const subEnterpriseQuery = useQuery<SubEnterprise[]>({
    queryKey: ["sub-enterprises", selectedEnterpriseId],
    queryFn: async (): Promise<SubEnterprise[]> => apiClient.listSubEnterprises(token ?? "", selectedEnterpriseId),
    enabled: Boolean(token && selectedEnterpriseId)
  });
  const createMutation = useMutation<Point, Error, PointFormValues>({
    mutationFn: async (values: PointFormValues): Promise<Point> => {
      return apiClient.createPoint(token ?? "", {
        enterpriseId: values.enterpriseId,
        subEnterpriseId: values.subEnterpriseId || undefined,
        name: values.name,
        startDate: values.startDate,
        endDate: values.endDate,
        frequency: values.frequency,
        reportPeriod: values.reportPeriod
      });
    },
    onSuccess: (point: Point) => {
      setCreatedPoint(point);
      setSelectedParameterIds(new Set());
      form.reset({
        enterpriseId: "",
        subEnterpriseId: "",
        name: "",
        startDate: "",
        endDate: "",
        frequency: "",
        reportPeriod: ""
      });
    },
    onError: (error: Error) => {
      logClientError({ error, context: "point-create" });
    }
  });
  const parameterQuery = useQuery<Parameter[]>({
    queryKey: ["parameters"],
    queryFn: async (): Promise<Parameter[]> =>
      apiClient.listParameters(token ?? "", { classe: classSearch, parametro: parameterSearch }),
    enabled: Boolean(token && isModalOpen)
  });
  const linkedQuery = useQuery<PointParameter[]>({
    queryKey: ["point-parameters", createdPoint?.id],
    queryFn: async (): Promise<PointParameter[]> => apiClient.listPointParameters(token ?? "", createdPoint?.id ?? ""),
    enabled: Boolean(token && createdPoint?.id)
  });
  const linkMutation = useMutation<PointParameter[], Error, string[]>({
    mutationFn: async (parameterIds: string[]): Promise<PointParameter[]> => {
      if (!createdPoint) {
        return [];
      }
      return apiClient.createPointParameters(token ?? "", { pointId: createdPoint.id, parameterIds });
    },
    onSuccess: () => {
      setIsModalOpen(false);
      setSelectedParameterIds(new Set());
      linkedQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "point-parameters-create" });
    }
  });
  const handleSubmit = (values: PointFormValues): void => {
    createMutation.mutate(values);
  };
  const enterprises: Enterprise[] = enterpriseQuery.data ?? [];
  const subEnterprises: SubEnterprise[] = subEnterpriseQuery.data ?? [];
  const parameters: Parameter[] = parameterQuery.data ?? [];
  const linkedParameters: PointParameter[] = linkedQuery.data ?? [];
  const isEnterpriseLoading: boolean = enterpriseQuery.isLoading;
  const isEnterpriseError: boolean = enterpriseQuery.isError;
  const isSubEnterpriseLoading: boolean = subEnterpriseQuery.isLoading;
  const isSubEnterpriseError: boolean = subEnterpriseQuery.isError;
  const isSubEnterpriseDisabled: boolean = !selectedEnterpriseId;
  const canOpenModal: boolean = Boolean(createdPoint?.id);
  const selectedCount: number = selectedParameterIds.size;
  const isParametersLoading: boolean = parameterQuery.isLoading;
  const isParametersError: boolean = parameterQuery.isError;
  const isLinkedLoading: boolean = linkedQuery.isLoading;
  const isLinkedError: boolean = linkedQuery.isError;
  useEffect(() => {
    if (!selectedEnterpriseId) {
      form.setValue("subEnterpriseId", "");
      return;
    }
    if (subEnterprises.length === 0) {
      form.setValue("subEnterpriseId", "");
    }
  }, [form, selectedEnterpriseId, subEnterprises]);
  const filteredParameters: Parameter[] = useMemo(() => {
    const classFilter: string = classSearch.trim().toLowerCase();
    const parameterFilter: string = parameterSearch.trim().toLowerCase();
    return parameters.filter((item: Parameter) => {
      const classValue: string = (item.className ?? "").toLowerCase();
      const parameterValue: string = (item.name ?? "").toLowerCase();
      const classMatch: boolean = classFilter ? classValue.includes(classFilter) : true;
      const parameterMatch: boolean = parameterFilter ? parameterValue.includes(parameterFilter) : true;
      return classMatch && parameterMatch;
    });
  }, [classSearch, parameterSearch, parameters]);
  const handleClassSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setClassSearch(event.target.value);
  };
  const handleParameterSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setParameterSearch(event.target.value);
  };
  const toggleParameter = (parameterId: string): void => {
    setSelectedParameterIds((current) => {
      const updated = new Set(current);
      if (updated.has(parameterId)) {
        updated.delete(parameterId);
      } else {
        updated.add(parameterId);
      }
      return updated;
    });
  };
  const handleOpenModal = (): void => {
    setClassSearch("");
    setParameterSearch("");
    setSelectedParameterIds(new Set());
    setIsModalOpen(true);
  };
  const handleCloseModal = (): void => {
    setIsModalOpen(false);
  };
  const handleSaveParameters = (): void => {
    const ids: string[] = Array.from(selectedParameterIds);
    if (ids.length > 0) {
      linkMutation.mutate(ids);
    }
  };
  const modalColumns = [
    { id: "select", label: "" },
    { id: "class", label: t("parameters.table.class") },
    { id: "parameter", label: t("parameters.table.parameter") },
    { id: "value", label: t("parameters.table.value") }
  ];
  const modalRows = filteredParameters.map((item: Parameter) => ({
    id: item.id,
    cells: [
      <input
        key={`${item.id}-select`}
        type="checkbox"
        aria-label={t("parameters.table.select")}
        checked={selectedParameterIds.has(item.id)}
        onChange={() => toggleParameter(item.id)}
      />,
      item.className ?? "-",
      item.name ?? "-",
      item.value ?? "-"
    ]
  }));
  const linkedColumns = [
    { id: "class", label: t("parameters.table.class") },
    { id: "parameter", label: t("parameters.table.parameter") },
    { id: "value", label: t("parameters.table.value") }
  ];
  const linkedRows = linkedParameters.map((item: PointParameter) => ({
    id: item.id,
    cells: [item.className ?? "-", item.name ?? "-", item.value]
  }));
  return (
    <div className="form-grid">
      <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField label={t("points.form.enterprise")} htmlFor="enterpriseId" error={form.formState.errors.enterpriseId?.message}>
          <select id="enterpriseId" {...form.register("enterpriseId")} disabled={isEnterpriseLoading || isEnterpriseError}>
            <option value="">{t("general.select")}</option>
            {enterprises.map((enterprise: Enterprise) => (
              <option key={enterprise.id} value={enterprise.id}>
                {enterprise.name}
              </option>
            ))}
          </select>
        </FormField>
        {isEnterpriseError ? <small>{t("general.error")}</small> : null}
        <FormField label={t("points.form.subEnterprise")} htmlFor="subEnterpriseId" hint={t("general.optional")}>
          <select
            id="subEnterpriseId"
            {...form.register("subEnterpriseId")}
            disabled={isSubEnterpriseDisabled || isSubEnterpriseLoading || isSubEnterpriseError}
          >
            <option value="">{t("general.select")}</option>
            {subEnterprises.map((subEnterprise: SubEnterprise) => (
              <option key={subEnterprise.id} value={subEnterprise.id}>
                {subEnterprise.name}
              </option>
            ))}
          </select>
        </FormField>
        {isSubEnterpriseError ? <small>{t("general.error")}</small> : null}
        <FormField label={t("points.form.name")} htmlFor="name" error={form.formState.errors.name?.message}>
          <input id="name" type="text" {...form.register("name")} />
        </FormField>
        <FormField label={t("points.form.startDate")} htmlFor="startDate" hint={t("general.optional")}>
          <input id="startDate" type="date" {...form.register("startDate")} />
        </FormField>
        <FormField label={t("points.form.endDate")} htmlFor="endDate" hint={t("general.optional")}>
          <input id="endDate" type="date" {...form.register("endDate")} />
        </FormField>
        <FormField label={t("points.form.frequency")} htmlFor="frequency" hint={t("general.optional")}>
          <input id="frequency" type="number" min="0" {...form.register("frequency")} />
        </FormField>
        <FormField label={t("points.form.reportPeriod")} htmlFor="reportPeriod" hint={t("general.optional")}>
          <input id="reportPeriod" type="number" min="0" {...form.register("reportPeriod")} />
        </FormField>
        <Button type="submit" variant="primary" disabled={createMutation.isPending}>
          {createMutation.isPending ? t("general.loading") : t("points.form.save")}
        </Button>
      </form>
      <div className="form-grid">
        <div className="point-parameters-header">
          <div>
            <h3>{t("points.parameters.title")}</h3>
            <p>{t("points.parameters.subtitle")}</p>
          </div>
          <Button type="button" variant="secondary" disabled={!canOpenModal} onClick={handleOpenModal}>
            {t("points.parameters.button")}
          </Button>
        </div>
        {!canOpenModal ? <small>{t("points.parameters.helper")}</small> : null}
        {isLinkedLoading ? <LoadingState label={t("general.loading")} /> : null}
        {isLinkedError ? (
          <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => linkedQuery.refetch()} />
        ) : null}
        {!isLinkedLoading && !isLinkedError ? (
          linkedRows.length > 0 ? (
            <DataTable columns={linkedColumns} rows={linkedRows} />
          ) : (
            <EmptyState title={t("points.parameters.empty")} />
          )
        ) : null}
      </div>
      {isModalOpen ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h3>{t("points.parameters.modal.title")}</h3>
                <p>{t("points.parameters.modal.subtitle")}</p>
              </div>
              <Button type="button" variant="ghost" onClick={handleCloseModal}>
                {t("general.cancel")}
              </Button>
            </header>
            <div className="form-grid">
              <div className="modal-search-grid">
                <FormField label={t("parameters.search.class")} htmlFor="classSearch">
                  <input id="classSearch" type="search" value={classSearch} onChange={handleClassSearchChange} />
                </FormField>
                <FormField label={t("parameters.search.parameter")} htmlFor="parameterSearch">
                  <input id="parameterSearch" type="search" value={parameterSearch} onChange={handleParameterSearchChange} />
                </FormField>
              </div>
              {isParametersLoading ? <LoadingState label={t("general.loading")} /> : null}
              {isParametersError ? (
                <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => parameterQuery.refetch()} />
              ) : null}
              {!isParametersLoading && !isParametersError ? (
                modalRows.length > 0 ? (
                  <DataTable columns={modalColumns} rows={modalRows} />
                ) : (
                  <EmptyState title={t("points.parameters.modal.empty")} />
                )
              ) : null}
            </div>
            <div className="modal-actions">
              <small>{t("points.parameters.modal.selected", { count: selectedCount })}</small>
              <div className="modal-actions-buttons">
                <Button type="button" variant="ghost" onClick={handleCloseModal}>
                  {t("general.cancel")}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleSaveParameters}
                  disabled={selectedCount === 0 || linkMutation.isPending}
                >
                  {linkMutation.isPending ? t("general.loading") : t("points.parameters.modal.save")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
