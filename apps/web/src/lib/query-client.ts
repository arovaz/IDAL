import { QueryClient, QueryClientConfig } from "@tanstack/react-query";

const DEFAULT_STALE_TIME_MS: number = 30000;
const DEFAULT_RETRY_COUNT: number = 1;

const queryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: DEFAULT_STALE_TIME_MS,
      retry: DEFAULT_RETRY_COUNT,
      refetchOnWindowFocus: false
    }
  }
};

export function createQueryClient(): QueryClient {
  return new QueryClient(queryClientConfig);
}
