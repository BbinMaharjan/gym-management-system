import { dehydrate, type DehydratedState } from "@tanstack/react-query";
import { getQueryClient } from "./query-client";

export interface PageQuery {
  queryKey: readonly unknown[];
  queryFn: () => Promise<unknown>;
}

/**
 * Fetches the given queries on the server and returns a dehydrated
 * TanStack Query state for HydrationBoundary.
 */
export async function loadPageQueries(
  queries: PageQuery[]
): Promise<DehydratedState> {
  const queryClient = getQueryClient();

  await Promise.all(
    queries.map(({ queryKey, queryFn }) =>
      queryClient.fetchQuery({
        queryKey: [...queryKey],
        queryFn,
        retry: false,
        staleTime: 60_000,
      })
    )
  );

  return dehydrate(queryClient);
}
