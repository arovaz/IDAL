"use client";

import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { FormField } from "@/components/form-field";
import { LoadingState } from "@/components/loading-state";
import { SectionCard } from "@/components/section-card";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { apiClient } from "@/lib/api-client";
import { formatDate } from "@/lib/format-date";
import { useAuthStore } from "@/lib/auth-store";
import type { Condition } from "@/types/condition";
import type { Enterprise } from "@/types/enterprise";
import type { SubEnterprise } from "@/types/sub-enterprise";

const DUE_SOON_DAYS: number = 30;
const REVEAL_COLUMN_COUNT: number = 3;
const ALL_FILTER_VALUE: string = "all";

type DueStatus = "ok" | "dueSoon" | "overdue" | "none";

interface SamplingPoint {
  id: string;
  enterpriseId: string;
  subEnterpriseId: string | null;
  name: string;
  dueDate: string | null;
}

interface Parameter {
  id: string;
  pointId: string;
  name: string;
  dueDate: string | null;
}

interface DashboardData {
  enterprises: Enterprise[];
  conditions: Condition[];
  subEnterprises: SubEnterprise[];
  samplingPoints: SamplingPoint[];
  parameters: Parameter[];
}

interface DashboardListItemProps {
  title: string;
  meta?: string;
  dueDateText: string;
  statusLabel: string;
  statusVariant: "active" | "warning" | "danger" | "neutral";
  action?: ReactNode;
}

function getDateTime(params: { value?: string | null }): number | null {
  if (!params.value) {
    return null;
  }
  const timeValue: number = new Date(params.value).getTime();
  if (Number.isNaN(timeValue)) {
    return null;
  }
  return timeValue;
}

function getDueStatus(params: { dueDate?: string | null; now?: number }): DueStatus {
  const now: number = params.now ?? Date.now();
  const dueTime: number | null = getDateTime({ value: params.dueDate });
  if (dueTime === null) {
    return "none";
  }
  if (dueTime < now) {
    return "overdue";
  }
  const dueSoonLimit: number = now + DUE_SOON_DAYS * 24 * 60 * 60 * 1000;
  if (dueTime <= dueSoonLimit) {
    return "dueSoon";
  }
  return "ok";
}

function getDueStatusLabel(params: { status: DueStatus; t: (key: string) => string }): string {
  if (params.status === "overdue") {
    return params.t("status.overdue");
  }
  if (params.status === "dueSoon") {
    return params.t("status.dueSoon");
  }
  if (params.status === "ok") {
    return params.t("dashboard.due.ok");
  }
  return params.t("dashboard.due.none");
}

function getDueStatusVariant(params: { status: DueStatus }): "active" | "warning" | "danger" | "neutral" {
  if (params.status === "overdue") {
    return "danger";
  }
  if (params.status === "dueSoon") {
    return "warning";
  }
  if (params.status === "ok") {
    return "active";
  }
  return "neutral";
}

function getDueCounts(params: { dates: Array<string | null | undefined>; now?: number }): { dueSoon: number; overdue: number } {
  const now: number = params.now ?? Date.now();
  return params.dates.reduce(
    (counts: { dueSoon: number; overdue: number }, dateValue: string | null | undefined) => {
      const status: DueStatus = getDueStatus({ dueDate: dateValue, now });
      if (status === "overdue") {
        counts.overdue += 1;
      }
      if (status === "dueSoon") {
        counts.dueSoon += 1;
      }
      return counts;
    },
    { dueSoon: 0, overdue: 0 }
  );
}

function getEarliestDueDate(params: { dates: Array<string | null | undefined> }): string | null {
  let earliestTime: number | null = null;
  let earliestDate: string | null = null;
  params.dates.forEach((dateValue: string | null | undefined) => {
    const timeValue: number | null = getDateTime({ value: dateValue });
    if (timeValue === null) {
      return;
    }
    if (earliestTime === null || timeValue < earliestTime) {
      earliestTime = timeValue;
      earliestDate = dateValue ?? null;
    }
  });
  return earliestDate;
}

function getConditionStatusLabel(params: { status: Condition["status"]; t: (key: string) => string }): string {
  if (params.status === "completed") {
    return params.t("status.completed");
  }
  if (params.status === "inactive") {
    return params.t("status.inactive");
  }
  return params.t("status.active");
}

function buildRevealClassName(params: { index: number; baseClassName: string }): string {
  const position: number = params.index % REVEAL_COLUMN_COUNT;
  if (position === 1) {
    return `${params.baseClassName} reveal reveal-delay-1`;
  }
  if (position === 2) {
    return `${params.baseClassName} reveal reveal-delay-2`;
  }
  return `${params.baseClassName} reveal`;
}

function filterConditions(params: { conditions: Condition[]; selectedEnterpriseId: string }): Condition[] {
  if (params.selectedEnterpriseId === ALL_FILTER_VALUE) {
    return params.conditions;
  }
  return params.conditions.filter((condition: Condition) => condition.enterpriseId === params.selectedEnterpriseId);
}

function filterSubEnterprises(params: {
  subEnterprises: SubEnterprise[];
  selectedEnterpriseId: string;
  selectedSubEnterpriseId: string;
}): SubEnterprise[] {
  const enterpriseFiltered: SubEnterprise[] =
    params.selectedEnterpriseId === ALL_FILTER_VALUE
      ? params.subEnterprises
      : params.subEnterprises.filter((subEnterprise: SubEnterprise) => subEnterprise.enterpriseId === params.selectedEnterpriseId);
  if (params.selectedSubEnterpriseId === ALL_FILTER_VALUE) {
    return enterpriseFiltered;
  }
  return enterpriseFiltered.filter((subEnterprise: SubEnterprise) => subEnterprise.id === params.selectedSubEnterpriseId);
}

function filterSamplingPoints(params: {
  samplingPoints: SamplingPoint[];
  selectedEnterpriseId: string;
  selectedSubEnterpriseId: string;
  selectedPointId: string;
}): SamplingPoint[] {
  const enterpriseFiltered: SamplingPoint[] =
    params.selectedEnterpriseId === ALL_FILTER_VALUE
      ? params.samplingPoints
      : params.samplingPoints.filter((point: SamplingPoint) => point.enterpriseId === params.selectedEnterpriseId);
  const subEnterpriseFiltered: SamplingPoint[] =
    params.selectedSubEnterpriseId === ALL_FILTER_VALUE
      ? enterpriseFiltered
      : enterpriseFiltered.filter((point: SamplingPoint) => point.subEnterpriseId === params.selectedSubEnterpriseId);
  if (params.selectedPointId === ALL_FILTER_VALUE) {
    return subEnterpriseFiltered;
  }
  return subEnterpriseFiltered.filter((point: SamplingPoint) => point.id === params.selectedPointId);
}

function filterParameters(params: {
  parameters: Parameter[];
  samplingPoints: SamplingPoint[];
  selectedPointId: string;
}): Parameter[] {
  const pointIds: Set<string> =
    params.selectedPointId === ALL_FILTER_VALUE
      ? new Set(params.samplingPoints.map((point: SamplingPoint) => point.id))
      : new Set([params.selectedPointId]);
  if (pointIds.size === 0) {
    return [];
  }
  return params.parameters.filter((parameter: Parameter) => pointIds.has(parameter.pointId));
}

function DashboardListItem({ title, meta, dueDateText, statusLabel, statusVariant, action }: DashboardListItemProps): JSX.Element {
  return (
    <li className="dashboard-list-item">
      <div>
        <p className="dashboard-item-title">{title}</p>
        {meta ? <p className="dashboard-item-meta">{meta}</p> : null}
      </div>
      <div className="dashboard-item-right">
        <span className="dashboard-item-date">{dueDateText}</span>
        <StatusBadge label={statusLabel} variant={statusVariant} />
        {action ? <div className="dashboard-action">{action}</div> : null}
      </div>
    </li>
  );
}

export function DashboardOverview(): JSX.Element {
  const { t } = useTranslation();
  type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<string>(ALL_FILTER_VALUE);
  const [selectedSubEnterpriseId, setSelectedSubEnterpriseId] = useState<string>(ALL_FILTER_VALUE);
  const [selectedPointId, setSelectedPointId] = useState<string>(ALL_FILTER_VALUE);
  const dashboardQuery = useQuery<DashboardData>({
    queryKey: ["dashboard-overview"],
    queryFn: async (): Promise<DashboardData> => {
      const [enterprises, conditions, subEnterprises] = await Promise.all([
        apiClient.listEnterprises(token ?? ""),
        apiClient.listConditions(token ?? ""),
        apiClient.listSubEnterprises(token ?? "")
      ]);
      return { enterprises, conditions, subEnterprises, samplingPoints: [], parameters: [] };
    },
    enabled: Boolean(token)
  });
  const data: DashboardData = dashboardQuery.data ?? {
    enterprises: [],
    conditions: [],
    subEnterprises: [],
    samplingPoints: [],
    parameters: []
  };
  const enterprises: Enterprise[] = data.enterprises;
  const conditions: Condition[] = data.conditions;
  const subEnterprises: SubEnterprise[] = data.subEnterprises;
  const samplingPoints: SamplingPoint[] = data.samplingPoints;
  const parameters: Parameter[] = data.parameters;
  const isLoading: boolean = dashboardQuery.isLoading;
  const hasError: boolean = dashboardQuery.isError;
  const errorMessage: string | null =
    dashboardQuery.error instanceof Error ? dashboardQuery.error.message : null;
  const subEnterpriseOptions: SubEnterprise[] = filterSubEnterprises({
    subEnterprises,
    selectedEnterpriseId,
    selectedSubEnterpriseId: ALL_FILTER_VALUE
  });
  const pointOptions: SamplingPoint[] = filterSamplingPoints({
    samplingPoints,
    selectedEnterpriseId,
    selectedSubEnterpriseId,
    selectedPointId: ALL_FILTER_VALUE
  });
  const filteredSubEnterprises: SubEnterprise[] = filterSubEnterprises({
    subEnterprises,
    selectedEnterpriseId,
    selectedSubEnterpriseId
  });
  const filteredSamplingPoints: SamplingPoint[] = filterSamplingPoints({
    samplingPoints,
    selectedEnterpriseId,
    selectedSubEnterpriseId,
    selectedPointId
  });
  const filteredParameters: Parameter[] = filterParameters({
    parameters,
    samplingPoints: filteredSamplingPoints,
    selectedPointId
  });
  const filteredConditions: Condition[] = filterConditions({ conditions, selectedEnterpriseId });
  const filteredEnterprises: Enterprise[] =
    selectedEnterpriseId === ALL_FILTER_VALUE
      ? enterprises
      : enterprises.filter((enterprise: Enterprise) => enterprise.id === selectedEnterpriseId);
  const isSubEnterpriseDisabled: boolean = selectedEnterpriseId === ALL_FILTER_VALUE;
  const isPointDisabled: boolean = selectedEnterpriseId === ALL_FILTER_VALUE;
  const subEnterpriseLookup: Map<string, string> = new Map(
    subEnterprises.map((subEnterprise: SubEnterprise) => [subEnterprise.id, subEnterprise.name])
  );
  const pointLookup: Map<string, string> = new Map(
    samplingPoints.map((point: SamplingPoint) => [point.id, point.name])
  );
  const dueDateValues: Array<string | null | undefined> = [
    ...filteredEnterprises.map((enterprise: Enterprise) => enterprise.licenseDueDate),
    ...filteredConditions.map((condition: Condition) => condition.dueDate),
    ...filteredSubEnterprises.map(() => null),
    ...filteredSamplingPoints.map((point: SamplingPoint) => point.dueDate),
    ...filteredParameters.map((parameter: Parameter) => parameter.dueDate)
  ];
  const dueCounts: { dueSoon: number; overdue: number } = getDueCounts({ dates: dueDateValues });
  useEffect(() => {
    if (selectedEnterpriseId === ALL_FILTER_VALUE) {
      return;
    }
    const hasEnterprise: boolean = enterprises.some((enterprise: Enterprise) => enterprise.id === selectedEnterpriseId);
    if (!hasEnterprise) {
      setSelectedEnterpriseId(ALL_FILTER_VALUE);
      setSelectedSubEnterpriseId(ALL_FILTER_VALUE);
      setSelectedPointId(ALL_FILTER_VALUE);
    }
  }, [enterprises, selectedEnterpriseId]);
  useEffect(() => {
    if (selectedSubEnterpriseId === ALL_FILTER_VALUE) {
      return;
    }
    const hasSubEnterprise: boolean = subEnterpriseOptions.some(
      (subEnterprise: SubEnterprise) => subEnterprise.id === selectedSubEnterpriseId
    );
    if (!hasSubEnterprise) {
      setSelectedSubEnterpriseId(ALL_FILTER_VALUE);
      setSelectedPointId(ALL_FILTER_VALUE);
    }
  }, [subEnterpriseOptions, selectedSubEnterpriseId]);
  useEffect(() => {
    if (selectedPointId === ALL_FILTER_VALUE) {
      return;
    }
    const hasPoint: boolean = pointOptions.some((point: SamplingPoint) => point.id === selectedPointId);
    if (!hasPoint) {
      setSelectedPointId(ALL_FILTER_VALUE);
    }
  }, [pointOptions, selectedPointId]);
  const handleEnterpriseChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    setSelectedEnterpriseId(event.target.value);
    setSelectedSubEnterpriseId(ALL_FILTER_VALUE);
    setSelectedPointId(ALL_FILTER_VALUE);
  };
  const handleSubEnterpriseChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    setSelectedSubEnterpriseId(event.target.value);
    setSelectedPointId(ALL_FILTER_VALUE);
  };
  const handlePointChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    setSelectedPointId(event.target.value);
  };
  if (isLoading) {
    return <LoadingState label={t("general.loading")} />;
  }
  if (hasError) {
    return (
      <ErrorState
        title={t("general.error")}
        subtitle={t("dashboard.subtitle")}
        details={errorMessage ?? undefined}
        actionLabel={t("general.retry")}
        onRetry={() => dashboardQuery.refetch()}
      />
    );
  }
  return (
    <div className="form-grid">
      <SectionCard title={t("dashboard.filter.title")} subtitle={t("dashboard.filter.subtitle")}>
        <div className="dashboard-filter-grid">
          <FormField label={t("dashboard.filter.enterprise")} htmlFor="enterpriseFilter">
            <select id="enterpriseFilter" value={selectedEnterpriseId} onChange={handleEnterpriseChange}>
              <option value={ALL_FILTER_VALUE}>{t("dashboard.filter.allEnterprises")}</option>
              {enterprises.map((enterprise: Enterprise) => (
                <option key={enterprise.id} value={enterprise.id}>
                  {enterprise.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label={t("dashboard.filter.subEnterprise")} htmlFor="subEnterpriseFilter">
            <select
              id="subEnterpriseFilter"
              value={selectedSubEnterpriseId}
              onChange={handleSubEnterpriseChange}
              disabled={isSubEnterpriseDisabled}
            >
              <option value={ALL_FILTER_VALUE}>{t("dashboard.filter.allSubEnterprises")}</option>
              {subEnterpriseOptions.map((subEnterprise: SubEnterprise) => (
                <option key={subEnterprise.id} value={subEnterprise.id}>
                  {subEnterprise.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label={t("dashboard.filter.point")} htmlFor="pointFilter">
            <select id="pointFilter" value={selectedPointId} onChange={handlePointChange} disabled={isPointDisabled}>
              <option value={ALL_FILTER_VALUE}>{t("dashboard.filter.allPoints")}</option>
              {pointOptions.map((point: SamplingPoint) => (
                <option key={point.id} value={point.id}>
                  {point.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      </SectionCard>
      <div className="section-grid">
        <StatCard label={t("dashboard.stats.enterprises")} value={filteredEnterprises.length.toString()} />
        <StatCard label={t("dashboard.stats.subEnterprises")} value={filteredSubEnterprises.length.toString()} />
        <StatCard label={t("dashboard.stats.conditions")} value={filteredConditions.length.toString()} />
        <StatCard label={t("dashboard.stats.points")} value={filteredSamplingPoints.length.toString()} />
        <StatCard label={t("dashboard.stats.parameters")} value={filteredParameters.length.toString()} />
        <StatCard label={t("dashboard.stats.dueSoon")} value={dueCounts.dueSoon.toString()} />
        <StatCard label={t("dashboard.stats.overdue")} value={dueCounts.overdue.toString()} />
      </div>
      {filteredEnterprises.length > 0 ? (
        <div className="dashboard-grid">
          {filteredEnterprises.map((enterprise: Enterprise, index: number) => {
            const enterpriseSubEnterprises: SubEnterprise[] = filteredSubEnterprises.filter(
              (subEnterprise: SubEnterprise) => subEnterprise.enterpriseId === enterprise.id
            );
            const enterpriseConditions: Condition[] = filteredConditions.filter(
              (condition: Condition) => condition.enterpriseId === enterprise.id
            );
            const enterpriseSamplingPoints: SamplingPoint[] = filteredSamplingPoints.filter(
              (point: SamplingPoint) => point.enterpriseId === enterprise.id
            );
            const enterpriseParameters: Parameter[] = filteredParameters.filter((parameter: Parameter) =>
              enterpriseSamplingPoints.some((point: SamplingPoint) => point.id === parameter.pointId)
            );
            const enterpriseDueDates: Array<string | null | undefined> = [
              enterprise.licenseDueDate,
              ...enterpriseSubEnterprises.map(() => null),
              ...enterpriseConditions.map((condition: Condition) => condition.dueDate),
              ...enterpriseSamplingPoints.map((point: SamplingPoint) => point.dueDate),
              ...enterpriseParameters.map((parameter: Parameter) => parameter.dueDate)
            ];
            const earliestDueDate: string | null = getEarliestDueDate({ dates: enterpriseDueDates });
            const dueStatus: DueStatus = getDueStatus({ dueDate: earliestDueDate });
            const dueStatusLabel: string = getDueStatusLabel({ status: dueStatus, t });
            const dueStatusVariant: "active" | "warning" | "danger" | "neutral" = getDueStatusVariant({
              status: dueStatus
            });
            const subEnterpriseLabel: string =
              enterpriseSubEnterprises.length > 0
                ? enterpriseSubEnterprises.map((subEnterprise: SubEnterprise) => subEnterprise.name).join(", ")
                : t("dashboard.enterprise.noSub");
            const dueDateText: string = formatDate({ value: earliestDueDate, fallback: t("dashboard.due.none") });
            const cardClassName: string = buildRevealClassName({ index, baseClassName: "dashboard-enterprise-card" });
            return (
              <section key={enterprise.id} className={cardClassName}>
                <div className="dashboard-enterprise-header">
                  <div>
                    <h3>{enterprise.name}</h3>
                    <p>{t("dashboard.enterprise.subtitle")}</p>
                  </div>
                  <Button type="button" variant="secondary" disabled>
                    {t("dashboard.enterprise.uploadProtocol")}
                  </Button>
                </div>
                <div className="dashboard-enterprise-meta">
                  <div>
                    <span className="dashboard-meta-label">{t("dashboard.enterprise.subEnterprises")}</span>
                    <p className="dashboard-meta-value">{subEnterpriseLabel}</p>
                  </div>
                  <div>
                    <span className="dashboard-meta-label">{t("dashboard.enterprise.costCenter")}</span>
                    <p className="dashboard-meta-value">{enterprise.idCc ?? "-"}</p>
                  </div>
                  <div>
                    <span className="dashboard-meta-label">{t("dashboard.enterprise.nextDueDate")}</span>
                    <div className="dashboard-meta-stack">
                      <p className="dashboard-meta-value">{dueDateText}</p>
                      <StatusBadge label={dueStatusLabel} variant={dueStatusVariant} />
                    </div>
                  </div>
                </div>
                <div className="dashboard-entity-grid">
                  <div className="dashboard-entity-card">
                    <div className="dashboard-entity-header">
                      <h3>{t("dashboard.section.conditions")}</h3>
                      <span>{enterpriseConditions.length.toString()}</span>
                    </div>
                    {enterpriseConditions.length > 0 ? (
                      <ul className="dashboard-list">
                        {enterpriseConditions.map((condition: Condition) => {
                          const conditionDueStatus: DueStatus = getDueStatus({ dueDate: condition.dueDate });
                          const conditionStatusLabel: string = getConditionStatusLabel({ status: condition.status, t });
                          const conditionDueLabel: string = getDueStatusLabel({ status: conditionDueStatus, t });
                          const conditionDueVariant: "active" | "warning" | "danger" | "neutral" = getDueStatusVariant({
                            status: conditionDueStatus
                          });
                          const conditionDueDateText: string = formatDate({
                            value: condition.dueDate,
                            fallback: t("dashboard.due.none")
                          });
                          return (
                            <DashboardListItem
                              key={condition.id}
                              title={condition.title}
                              meta={t("dashboard.condition.meta", { status: conditionStatusLabel })}
                              dueDateText={conditionDueDateText}
                              statusLabel={conditionDueLabel}
                              statusVariant={conditionDueVariant}
                            />
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="dashboard-empty">{t("dashboard.list.emptyConditions")}</p>
                    )}
                  </div>
                  <div className="dashboard-entity-card">
                    <div className="dashboard-entity-header">
                      <h3>{t("dashboard.section.points")}</h3>
                      <span>{enterpriseSamplingPoints.length.toString()}</span>
                    </div>
                    {enterpriseSamplingPoints.length > 0 ? (
                      <ul className="dashboard-list">
                        {enterpriseSamplingPoints.map((point: SamplingPoint) => {
                          const pointDueStatus: DueStatus = getDueStatus({ dueDate: point.dueDate });
                          const pointDueLabel: string = getDueStatusLabel({ status: pointDueStatus, t });
                          const pointDueVariant: "active" | "warning" | "danger" | "neutral" = getDueStatusVariant({
                            status: pointDueStatus
                          });
                          const pointDueDateText: string = formatDate({
                            value: point.dueDate,
                            fallback: t("dashboard.due.none")
                          });
                          const subEnterpriseName: string = point.subEnterpriseId
                            ? subEnterpriseLookup.get(point.subEnterpriseId) ?? t("dashboard.enterprise.noSub")
                            : t("dashboard.enterprise.noSub");
                          return (
                            <DashboardListItem
                              key={point.id}
                              title={point.name}
                              meta={t("dashboard.point.meta", { subEnterprise: subEnterpriseName })}
                              dueDateText={pointDueDateText}
                              statusLabel={pointDueLabel}
                              statusVariant={pointDueVariant}
                              action={
                                <Button type="button" variant="ghost" disabled>
                                  {t("dashboard.points.upload")}
                                </Button>
                              }
                            />
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="dashboard-empty">{t("dashboard.list.emptyPoints")}</p>
                    )}
                  </div>
                  <div className="dashboard-entity-card">
                    <div className="dashboard-entity-header">
                      <h3>{t("dashboard.section.parameters")}</h3>
                      <span>{enterpriseParameters.length.toString()}</span>
                    </div>
                    {enterpriseParameters.length > 0 ? (
                      <ul className="dashboard-list">
                        {enterpriseParameters.map((parameter: Parameter) => {
                          const parameterDueStatus: DueStatus = getDueStatus({ dueDate: parameter.dueDate });
                          const parameterDueLabel: string = getDueStatusLabel({ status: parameterDueStatus, t });
                          const parameterDueVariant: "active" | "warning" | "danger" | "neutral" = getDueStatusVariant({
                            status: parameterDueStatus
                          });
                          const parameterDueDateText: string = formatDate({
                            value: parameter.dueDate,
                            fallback: t("dashboard.due.none")
                          });
                          const pointName: string = pointLookup.get(parameter.pointId) ?? "-";
                          return (
                            <DashboardListItem
                              key={parameter.id}
                              title={parameter.name}
                              meta={t("dashboard.parameter.meta", { point: pointName })}
                              dueDateText={parameterDueDateText}
                              statusLabel={parameterDueLabel}
                              statusVariant={parameterDueVariant}
                            />
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="dashboard-empty">{t("dashboard.list.emptyParameters")}</p>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState title={t("dashboard.enterprise.empty")} />
      )}
    </div>
  );
}
