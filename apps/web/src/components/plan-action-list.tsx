"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ChangeEvent, MouseEvent } from "react";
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
import { followUpSchema } from "@/schemas/follow-up-schema";
import { planActionSchema } from "@/schemas/plan-action-schema";
import type { Enterprise } from "@/types/enterprise";
import type { FollowUp } from "@/types/follow-up";
import type { PlanAction, PlanCriticality, PlanStatus } from "@/types/plan-action";

interface PlanActionListResult {
  plans: PlanAction[];
  enterprises: Enterprise[];
}

interface PlanFilters {
  costCenter: string;
  subject: string;
  status: string;
  conclusionStart: string;
  conclusionEnd: string;
}

type PlanFormValues = z.infer<typeof planActionSchema>;
type FollowUpFormValues = z.infer<typeof followUpSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

const planStatuses: PlanStatus[] = ["Andamento", "Atrasado", "Finalizado", "Sem data prevista"];
const criticalityOptions: PlanCriticality[] = ["Baixo", "M\u00e9dio", "Alto"];

function getStatusVariant(status: PlanStatus): "active" | "warning" | "danger" | "neutral" {
  if (status === "Finalizado") {
    return "active";
  }
  if (status === "Atrasado") {
    return "danger";
  }
  if (status === "Sem data prevista") {
    return "neutral";
  }
  return "warning";
}

function buildDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildDateTimeLocalValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hours = `${date.getHours()}`.padStart(2, "0");
  const minutes = `${date.getMinutes()}`.padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return "-";
  }
  const dateValue = new Date(value);
  if (Number.isNaN(dateValue.getTime())) {
    return "-";
  }
  return dateValue.toLocaleString("pt-BR");
}

export function PlanActionList(): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [filters, setFilters] = useState<PlanFilters>({
    costCenter: "",
    subject: "",
    status: "",
    conclusionStart: "",
    conclusionEnd: ""
  });
  const [sortState, setSortState] = useState<{ columnId: string; direction: "asc" | "desc" } | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanAction | null>(null);
  const planForm = useForm<PlanFormValues>({
    resolver: zodResolver(planActionSchema),
    defaultValues: {
      enterpriseId: "",
      subject: "",
      responsible: "",
      status: "Andamento",
      startDate: "",
      description: "",
      step: "",
      dueDate: "",
      conclusionDate: "",
      justification: "",
      notes: "",
      criticality: ""
    }
  });
  const followUpForm = useForm<FollowUpFormValues>({
    resolver: zodResolver(followUpSchema),
    defaultValues: {
      description: "",
      registeredAt: buildDateTimeLocalValue(new Date())
    }
  });
  const listQuery = useQuery<PlanActionListResult>({
    queryKey: ["action-plans", "enterprises"],
    queryFn: async (): Promise<PlanActionListResult> => {
      const [plans, enterprises] = await Promise.all([
        apiClient.listActionPlans(token ?? ""),
        apiClient.listEnterprises(token ?? "")
      ]);
      return { plans, enterprises };
    },
    enabled: Boolean(token)
  });
  const createMutation = useMutation<PlanAction, Error, PlanFormValues>({
    mutationFn: async (values: PlanFormValues): Promise<PlanAction> => {
      return apiClient.createActionPlan(token ?? "", {
        enterpriseId: values.enterpriseId,
        subject: values.subject,
        description: values.description || undefined,
        responsible: values.responsible,
        step: values.step || undefined,
        status: values.status,
        startDate: values.startDate,
        dueDate: values.dueDate || undefined,
        conclusionDate: values.conclusionDate || undefined,
        justification: values.justification || undefined,
        notes: values.notes || undefined,
        criticality: values.criticality ? (values.criticality as PlanCriticality) : undefined
      });
    },
    onSuccess: () => {
      planForm.reset({
        enterpriseId: "",
        subject: "",
        responsible: "",
        status: "Andamento",
        startDate: "",
        description: "",
        step: "",
        dueDate: "",
        conclusionDate: "",
        justification: "",
        notes: "",
        criticality: ""
      });
      setIsCreateModalOpen(false);
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "plan-action-create" });
    }
  });
  const concludeMutation = useMutation<PlanAction, Error, PlanAction>({
    mutationFn: async (plan: PlanAction): Promise<PlanAction> => {
      return apiClient.updateActionPlan(token ?? "", plan.id, {
        status: "Finalizado",
        conclusionDate: buildDateInputValue(new Date())
      });
    },
    onSuccess: () => {
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "plan-action-conclude" });
    }
  });
  const followUpQuery = useQuery<FollowUp[]>({
    queryKey: ["action-plan-followups", selectedPlan?.id],
    queryFn: async (): Promise<FollowUp[]> => apiClient.listActionPlanFollowUps(token ?? "", selectedPlan?.id ?? 0),
    enabled: Boolean(token && selectedPlan?.id && isFollowUpModalOpen)
  });
  const followUpMutation = useMutation<FollowUp, Error, FollowUpFormValues>({
    mutationFn: async (values: FollowUpFormValues): Promise<FollowUp> => {
      if (!selectedPlan) {
        throw new Error("Plano não selecionado");
      }
      return apiClient.createActionPlanFollowUp(token ?? "", selectedPlan.id, {
        description: values.description,
        registeredAt: values.registeredAt || undefined
      });
    },
    onSuccess: () => {
      followUpForm.reset({
        description: "",
        registeredAt: buildDateTimeLocalValue(new Date())
      });
      followUpQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "plan-follow-up-create" });
    }
  });
  const handleFilterChange = (field: keyof PlanFilters) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters((prev) => ({ ...prev, [field]: event.target.value }));
  };
  const handleClearFilters = (): void => {
    setFilters({
      costCenter: "",
      subject: "",
      status: "",
      conclusionStart: "",
      conclusionEnd: ""
    });
  };
  const handleSort = (columnId: string): void => {
    setSortState((prev) => {
      if (prev?.columnId === columnId) {
        return { columnId, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { columnId, direction: "asc" };
    });
  };
  const handleOpenCreateModal = (): void => {
    setIsCreateModalOpen(true);
  };
  const handleCloseCreateModal = (): void => {
    setIsCreateModalOpen(false);
    planForm.reset({
      enterpriseId: "",
      subject: "",
      responsible: "",
      status: "Andamento",
      startDate: "",
      description: "",
      step: "",
      dueDate: "",
      conclusionDate: "",
      justification: "",
      notes: "",
      criticality: ""
    });
  };
  const handleOpenFollowUpModal = (plan: PlanAction): void => {
    setSelectedPlan(plan);
    followUpForm.reset({
      description: "",
      registeredAt: buildDateTimeLocalValue(new Date())
    });
    setIsFollowUpModalOpen(true);
  };
  const handleCloseFollowUpModal = (): void => {
    setIsFollowUpModalOpen(false);
    setSelectedPlan(null);
  };
  const handleConcludePlan = (plan: PlanAction): void => {
    concludeMutation.mutate(plan);
  };
  const closeActionMenu = (event: MouseEvent<HTMLButtonElement>): void => {
    const details = event.currentTarget.closest("details");
    if (details) {
      details.removeAttribute("open");
    }
  };
  const enterprises: Enterprise[] = listQuery.data?.enterprises ?? [];
  const plans: PlanAction[] = listQuery.data?.plans ?? [];
  const enterpriseLookup = useMemo(() => new Map<string, Enterprise>(enterprises.map((enterprise) => [enterprise.id, enterprise])), [enterprises]);
  const costCenterOptions = useMemo(() => {
    const values = new Set<string>();
    enterprises.forEach((enterprise) => {
      if (enterprise.idCc) {
        values.add(enterprise.idCc);
      }
    });
    return Array.from(values).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [enterprises]);
  const filteredPlans = useMemo(() => {
    const subjectFilter = filters.subject.trim().toLowerCase();
    const startTimestamp = filters.conclusionStart ? new Date(filters.conclusionStart).getTime() : null;
    const endTimestamp = filters.conclusionEnd ? new Date(filters.conclusionEnd).getTime() : null;
    return plans.filter((plan) => {
      const enterprise = enterpriseLookup.get(plan.enterpriseId);
      const costCenter = enterprise?.idCc ?? "";
      if (filters.costCenter && costCenter !== filters.costCenter) {
        return false;
      }
      if (filters.status && plan.status !== filters.status) {
        return false;
      }
      if (subjectFilter && !plan.subject.toLowerCase().includes(subjectFilter)) {
        return false;
      }
      if (startTimestamp || endTimestamp) {
        if (!plan.conclusionDate) {
          return false;
        }
        const planTimestamp = new Date(plan.conclusionDate).getTime();
        if (Number.isNaN(planTimestamp)) {
          return false;
        }
        if (startTimestamp && planTimestamp < startTimestamp) {
          return false;
        }
        if (endTimestamp && planTimestamp > endTimestamp) {
          return false;
        }
      }
      return true;
    });
  }, [enterpriseLookup, filters, plans]);
  const sortedPlans = useMemo(() => {
    if (!sortState) {
      return filteredPlans;
    }
    const { columnId, direction } = sortState;
    const multiplier = direction === "asc" ? 1 : -1;
    const sorted = [...filteredPlans].sort((a, b) => {
      const enterpriseA = enterpriseLookup.get(a.enterpriseId);
      const enterpriseB = enterpriseLookup.get(b.enterpriseId);
      const getDateValue = (value: string | null | undefined): number => {
        if (!value) {
          return 0;
        }
        const timestamp = new Date(value).getTime();
        return Number.isNaN(timestamp) ? 0 : timestamp;
      };
      const getValue = (plan: PlanAction, enterprise: Enterprise | undefined): string | number => {
        switch (columnId) {
          case "subject":
            return plan.subject;
          case "costCenter":
            return enterprise?.idCc ?? "";
          case "criticality":
            return plan.criticality ?? "";
          case "startDate":
            return getDateValue(plan.startDate);
          case "dueDate":
            return getDateValue(plan.dueDate);
          case "conclusionDate":
            return getDateValue(plan.conclusionDate);
          case "status":
            return plan.status;
          case "responsible":
            return plan.responsible;
          case "description":
            return plan.description ?? "";
          default:
            return "";
        }
      };
      const valueA = getValue(a, enterpriseA);
      const valueB = getValue(b, enterpriseB);
      if (typeof valueA === "number" && typeof valueB === "number") {
        return (valueA - valueB) * multiplier;
      }
      return String(valueA).localeCompare(String(valueB), "pt-BR", { sensitivity: "base" }) * multiplier;
    });
    return sorted;
  }, [enterpriseLookup, filteredPlans, sortState]);
  const columns = [
    { id: "subject", label: t("plans.table.subject"), sortable: true },
    { id: "costCenter", label: t("plans.table.costCenter"), sortable: true },
    { id: "criticality", label: t("plans.table.criticality"), sortable: true },
    { id: "startDate", label: t("plans.table.startDate"), sortable: true },
    { id: "dueDate", label: t("plans.table.dueDate"), sortable: true },
    { id: "conclusionDate", label: t("plans.table.conclusionDate"), sortable: true },
    { id: "status", label: t("plans.table.status"), sortable: true },
    { id: "responsible", label: t("plans.table.responsible"), sortable: true },
    { id: "description", label: t("plans.table.description"), sortable: true },
    { id: "actions", label: t("plans.table.actions") }
  ];
  const rows = sortedPlans.map((plan) => {
    const enterprise = enterpriseLookup.get(plan.enterpriseId);
    const costCenter = enterprise?.idCc ?? "-";
    return {
      id: plan.id.toString(),
      cells: [
        plan.subject || "-",
        costCenter || "-",
        plan.criticality ?? "-",
        formatDate({ value: plan.startDate, fallback: "-" }),
        formatDate({ value: plan.dueDate, fallback: "-" }),
        formatDate({ value: plan.conclusionDate, fallback: "-" }),
        <StatusBadge key={`${plan.id}-status`} label={plan.status} variant={getStatusVariant(plan.status)} />,
        plan.responsible || "-",
        plan.description ?? "-",
        <details key={`${plan.id}-actions`} className="table-actions">
          <summary>{t("plans.actions.menu")}</summary>
          <div className="table-actions-menu">
            <button
              type="button"
              onClick={(event) => {
                closeActionMenu(event);
                handleOpenFollowUpModal(plan);
              }}
            >
              {t("plans.actions.followUp")}
            </button>
            <button
              type="button"
              disabled={plan.status === "Finalizado" || concludeMutation.isPending}
              onClick={(event) => {
                closeActionMenu(event);
                handleConcludePlan(plan);
              }}
            >
              {plan.status === "Finalizado" ? t("plans.actions.concluded") : t("plans.actions.conclude")}
            </button>
          </div>
        </details>
      ]
    };
  });
  const isLoading = listQuery.isLoading;
  const hasError = listQuery.isError;
  const followUps = followUpQuery.data ?? [];
  const followUpColumns = [
    { id: "date", label: t("plans.followUp.table.date") },
    { id: "description", label: t("plans.followUp.table.description") }
  ];
  const followUpRows = followUps.map((followUp) => ({
    id: followUp.id.toString(),
    cells: [formatDateTime(followUp.registeredAt), followUp.description ?? "-"]
  }));
  return (
    <div className="form-grid">
      <SectionCard
        title={t("plans.filters.title")}
        subtitle={t("plans.filters.subtitle")}
        actions={
          <Button type="button" variant="primary" onClick={handleOpenCreateModal}>
            {t("plans.new.button")}
          </Button>
        }
      >
        <div className="form-grid">
          <div className="plan-filter-grid">
            <FormField label={t("plans.filters.costCenter")} htmlFor="planCostCenter">
              <select id="planCostCenter" value={filters.costCenter} onChange={handleFilterChange("costCenter")}>
                <option value="">{t("general.select")}</option>
                {costCenterOptions.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("plans.filters.subject")} htmlFor="planSubject">
              <input id="planSubject" type="search" value={filters.subject} onChange={handleFilterChange("subject")} />
            </FormField>
            <FormField label={t("plans.filters.status")} htmlFor="planStatus">
              <select id="planStatus" value={filters.status} onChange={handleFilterChange("status")}>
                <option value="">{t("general.select")}</option>
                {planStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("plans.filters.conclusionStart")} htmlFor="planConclusionStart">
              <input
                id="planConclusionStart"
                type="date"
                value={filters.conclusionStart}
                onChange={handleFilterChange("conclusionStart")}
              />
            </FormField>
            <FormField label={t("plans.filters.conclusionEnd")} htmlFor="planConclusionEnd">
              <input
                id="planConclusionEnd"
                type="date"
                value={filters.conclusionEnd}
                onChange={handleFilterChange("conclusionEnd")}
              />
            </FormField>
          </div>
          <div className="plan-filter-actions">
            <Button type="button" variant="ghost" onClick={handleClearFilters}>
              {t("plans.filters.clear")}
            </Button>
            <span>{t("plans.filters.count", { count: sortedPlans.length })}</span>
          </div>
        </div>
      </SectionCard>
      <SectionCard title={t("plans.list.title")} subtitle={t("plans.list.subtitle")}>
        <div className="form-grid">
          {isLoading ? <LoadingState label={t("general.loading")} /> : null}
          {hasError ? (
            <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => listQuery.refetch()} />
          ) : null}
          {!isLoading && !hasError ? (
            rows.length > 0 ? (
              <DataTable columns={columns} rows={rows} sortState={sortState} onSort={handleSort} />
            ) : (
              <EmptyState title={t("plans.empty")} />
            )
          ) : null}
        </div>
      </SectionCard>
      {isCreateModalOpen ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h3>{t("plans.form.title")}</h3>
                <p>{t("plans.form.subtitle")}</p>
              </div>
              <Button type="button" variant="ghost" onClick={handleCloseCreateModal}>
                {t("general.cancel")}
              </Button>
            </header>
            <form className="form-grid" onSubmit={planForm.handleSubmit((values) => createMutation.mutate(values))}>
              <FormField
                label={t("plans.form.enterprise")}
                htmlFor="planEnterpriseId"
                error={planForm.formState.errors.enterpriseId?.message}
              >
                <select
                  id="planEnterpriseId"
                  {...planForm.register("enterpriseId")}
                  disabled={listQuery.isLoading || listQuery.isError}
                >
                  <option value="">{t("general.select")}</option>
                  {enterprises.map((enterprise) => (
                    <option key={enterprise.id} value={enterprise.id}>
                      {enterprise.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label={t("plans.form.subject")} htmlFor="planSubjectInput" error={planForm.formState.errors.subject?.message}>
                <input id="planSubjectInput" type="text" {...planForm.register("subject")} />
              </FormField>
              <FormField
                label={t("plans.form.responsible")}
                htmlFor="planResponsible"
                error={planForm.formState.errors.responsible?.message}
              >
                <input id="planResponsible" type="text" {...planForm.register("responsible")} />
              </FormField>
              <FormField label={t("plans.form.status")} htmlFor="planStatusInput" error={planForm.formState.errors.status?.message}>
                <select id="planStatusInput" {...planForm.register("status")}>
                  {planStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label={t("plans.form.criticality")} htmlFor="planCriticality" hint={t("general.optional")}>
                <select id="planCriticality" {...planForm.register("criticality")}>
                  <option value="">{t("general.select")}</option>
                  {criticalityOptions.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label={t("plans.form.startDate")} htmlFor="planStartDate" error={planForm.formState.errors.startDate?.message}>
                <input id="planStartDate" type="date" {...planForm.register("startDate")} />
              </FormField>
              <FormField label={t("plans.form.dueDate")} htmlFor="planDueDate" hint={t("general.optional")}>
                <input id="planDueDate" type="date" {...planForm.register("dueDate")} />
              </FormField>
              <FormField label={t("plans.form.conclusionDate")} htmlFor="planConclusionDate" hint={t("general.optional")}>
                <input id="planConclusionDate" type="date" {...planForm.register("conclusionDate")} />
              </FormField>
              <FormField label={t("plans.form.step")} htmlFor="planStep" hint={t("general.optional")}>
                <input id="planStep" type="text" {...planForm.register("step")} />
              </FormField>
              <FormField label={t("plans.form.description")} htmlFor="planDescription" hint={t("general.optional")}>
                <textarea id="planDescription" rows={3} {...planForm.register("description")} />
              </FormField>
              <FormField label={t("plans.form.justification")} htmlFor="planJustification" hint={t("general.optional")}>
                <textarea id="planJustification" rows={3} {...planForm.register("justification")} />
              </FormField>
              <FormField label={t("plans.form.notes")} htmlFor="planNotes" hint={t("general.optional")}>
                <textarea id="planNotes" rows={3} {...planForm.register("notes")} />
              </FormField>
              <Button type="submit" variant="primary" disabled={createMutation.isPending}>
                {createMutation.isPending ? t("general.loading") : t("plans.form.save")}
              </Button>
            </form>
          </div>
        </div>
      ) : null}
      {isFollowUpModalOpen && selectedPlan ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h3>{t("plans.followUp.modal.title")}</h3>
                <p>{t("plans.followUp.modal.subtitle")}</p>
              </div>
              <Button type="button" variant="ghost" onClick={handleCloseFollowUpModal}>
                {t("general.cancel")}
              </Button>
            </header>
            <div className="form-grid">
              {followUpQuery.isLoading ? <LoadingState label={t("general.loading")} /> : null}
              {followUpQuery.isError ? (
                <ErrorState
                  title={t("general.error")}
                  actionLabel={t("general.retry")}
                  onRetry={() => followUpQuery.refetch()}
                />
              ) : null}
              {!followUpQuery.isLoading && !followUpQuery.isError ? (
                followUpRows.length > 0 ? (
                  <DataTable columns={followUpColumns} rows={followUpRows} />
                ) : (
                  <EmptyState title={t("plans.followUp.empty")} />
                )
              ) : null}
              <form className="form-grid" onSubmit={followUpForm.handleSubmit((values) => followUpMutation.mutate(values))}>
                <FormField
                  label={t("plans.followUp.form.description")}
                  htmlFor="followUpDescription"
                  error={followUpForm.formState.errors.description?.message}
                >
                  <textarea id="followUpDescription" rows={3} {...followUpForm.register("description")} />
                </FormField>
                <FormField label={t("plans.followUp.form.registeredAt")} htmlFor="followUpRegisteredAt" hint={t("general.optional")}>
                  <input id="followUpRegisteredAt" type="datetime-local" {...followUpForm.register("registeredAt")} />
                </FormField>
                <Button type="submit" variant="primary" disabled={followUpMutation.isPending}>
                  {followUpMutation.isPending ? t("general.loading") : t("plans.followUp.form.save")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
