"use client";

import { QueryClient, QueryClientProvider, isServer } from "@tanstack/react-query";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Production standard caching defaults
        staleTime: 5 * 60 * 1000,      // 5 minutes (data considered fresh for 5 mins)
        gcTime: 15 * 60 * 1000,         // 15 minutes (garbage collection hold time)
        refetchOnWindowFocus: true,     // Re-check in background when tab regains focus if stale
        refetchOnReconnect: true,       // Re-check when internet connection resumes
        retry: 2,                       // Retry up to 2 times on network failures
      },
      mutations: {
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
  if (isServer) {
    // Server: always make a new query client per request
    return makeQueryClient();
  } else {
    // Browser: create once and reuse across entire browser session
    if (!browserQueryClient) {
      browserQueryClient = makeQueryClient();
    }
    return browserQueryClient;
  }
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
