interface FormatDateParams {
  value: Date | string | null | undefined;
  fallback?: string;
}

export function formatDate(params: FormatDateParams): string {
  if (!params.value) {
    return params.fallback ?? "-";
  }
  const dateValue: Date = params.value instanceof Date ? params.value : new Date(params.value);
  if (Number.isNaN(dateValue.getTime())) {
    return params.fallback ?? "-";
  }
  const formatter: Intl.DateTimeFormat = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  return formatter.format(dateValue);
}
