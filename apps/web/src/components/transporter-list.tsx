"use client";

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
import { logClientError } from "@/lib/log-client-error";
import { transporterSchema } from "@/schemas/transporter-schema";
import type { Transporter } from "@/types/transporter";

interface TransporterListResult {
  transporters: Transporter[];
}

type TransporterFormValues = z.infer<typeof transporterSchema>;
type AuthStateSnapshot = ReturnType<typeof useAuthStore.getState>;

export function TransporterList(): JSX.Element {
  const { t } = useTranslation();
  const token = useAuthStore((state: AuthStateSnapshot) => state.token);
  const [searchValue, setSearchValue] = useState<string>("");
  const form = useForm<TransporterFormValues>({
    resolver: zodResolver(transporterSchema),
    defaultValues: {
      name: "",
      address: ""
    }
  });
  const listQuery = useQuery<TransporterListResult>({
    queryKey: ["transporters"],
    queryFn: async (): Promise<TransporterListResult> => {
      const transporters = await apiClient.listTransporters(token ?? "");
      return { transporters };
    },
    enabled: Boolean(token)
  });
  const createMutation = useMutation<Transporter, Error, TransporterFormValues>({
    mutationFn: async (values: TransporterFormValues): Promise<Transporter> => {
      return apiClient.createTransporter(token ?? "", {
        name: values.name,
        address: values.address
      });
    },
    onSuccess: () => {
      form.reset();
      listQuery.refetch();
    },
    onError: (error: Error) => {
      logClientError({ error, context: "transporter-create" });
    }
  });
  const handleSubmit = (values: TransporterFormValues): void => {
    createMutation.mutate(values);
  };
  const isLoading: boolean = listQuery.isLoading;
  const hasError: boolean = listQuery.isError;
  const transporters: Transporter[] = listQuery.data?.transporters ?? [];
  const normalizedSearch: string = searchValue.trim().toLowerCase();
  const filteredTransporters: Transporter[] = normalizedSearch
    ? transporters.filter((transporter: Transporter) => {
        const searchable: string = [transporter.name, transporter.address ?? ""].join(" ").toLowerCase();
        return searchable.includes(normalizedSearch);
      })
    : transporters;
  const columns = [
    { id: "name", label: t("transporters.form.name") },
    { id: "address", label: t("transporters.form.address") }
  ];
  const rows = filteredTransporters.map((transporter: Transporter) => ({
    id: transporter.id,
    cells: [transporter.name, transporter.address ?? "-"]
  }));
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setSearchValue(event.target.value);
  };
  return (
    <div className="form-grid">
      <SectionCard title={t("transporters.new")} subtitle={t("transporters.subtitle")}>
        <form className="form-grid" onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField label={t("transporters.form.name")} htmlFor="name" error={form.formState.errors.name?.message}>
            <input id="name" type="text" {...form.register("name")} />
          </FormField>
          <FormField label={t("transporters.form.address")} htmlFor="address" hint={t("general.optional")}>
            <input id="address" type="text" {...form.register("address")} />
          </FormField>
          <Button type="submit" variant="primary" disabled={createMutation.isPending}>
            {createMutation.isPending ? t("general.loading") : t("transporters.form.save")}
          </Button>
        </form>
      </SectionCard>
      <SectionCard title={t("transporters.title")} subtitle={t("transporters.subtitle")}>
        <div className="form-grid">
          <FormField label={t("general.search")} htmlFor="transporterSearch">
            <input
              id="transporterSearch"
              type="search"
              value={searchValue}
              placeholder={t("transporters.search.placeholder")}
              onChange={handleSearchChange}
            />
          </FormField>
          {isLoading ? <LoadingState label={t("general.loading")} /> : null}
          {hasError ? (
            <ErrorState title={t("general.error")} actionLabel={t("general.retry")} onRetry={() => listQuery.refetch()} />
          ) : null}
          {!isLoading && !hasError ? (
            rows.length > 0 ? <DataTable columns={columns} rows={rows} /> : <EmptyState title={t("transporters.list.empty")} />
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
