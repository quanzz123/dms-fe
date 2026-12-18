import { QueryClient } from '@tanstack/react-query';

// Browser singleton for mutation options and other non-component code.
// SSR requests receive isolated clients from getQueryClient().
let browserQueryClient: QueryClient | undefined;

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000
      }
    }
  });
}

export function getQueryClient() {
  // Never share a QueryClient between SSR requests. In the browser, keep one
  // instance so route loaders and mutation helpers use the same cache.
  if (typeof window === 'undefined') return createQueryClient();

  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}

export function setQueryClient(client: QueryClient) {
  browserQueryClient = client;
}
