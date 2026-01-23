interface LogClientErrorParams {
  error: unknown;
  context: string;
  metadata?: Record<string, string>;
}

function getErrorMessage(input: unknown): string {
  if (input instanceof Error) {
    return input.message;
  }
  return "Unknown error";
}

export function logClientError(params: LogClientErrorParams): void {
  const message: string = getErrorMessage(params.error);
  const metadata: Record<string, string> = params.metadata ?? {};
  console.error(`[${params.context}]`, message, metadata);
}
