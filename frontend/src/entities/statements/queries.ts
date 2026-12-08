import { createEntityQueries } from "@/lib/createEntityQueries";
import { useEntityRealtimeSync } from "@/lib/useEntityRealtimeSync";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import type { ListFilters, StatementDetails } from "./types";

export const queries = createEntityQueries<StatementDetails>("statements", api);

export function usePaginated(
  params: { skip: number; limit: number } & ListFilters,
) {
  return queries.usePaginatedList(params);
}

export function useLatest() {
  return useQuery({
    queryKey: ["latest-statements"],
    queryFn: () => {
      console.log("Fetching latest statements...");
      return api.latest();
    },
  });
}

export function useRealtimeSync() {
  useEntityRealtimeSync(
    queries.keys,
    "statements/+/status",
    (topic) => topic.split("/")[1],
  );
}
