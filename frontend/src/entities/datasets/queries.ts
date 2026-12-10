import { createEntityQueries } from "@/lib/createEntityQueries";
import { useEntityRealtimeSync } from "@/lib/useEntityRealtimeSync";
import { api } from "./api";
import type { Dataset, ListFilters } from "./types";
import { useQuery } from "@tanstack/react-query";

export const queries = createEntityQueries<Dataset>("datasets", api);

export function useCocoDataset(datasetId: string) {
  return useQuery({
    queryKey: ["datasets", "coco", datasetId],
    queryFn: () => api.getCocoDataset(datasetId),
  });
}

export function usePaginated(
  params: { skip: number; limit: number } & ListFilters,
) {
  return queries.usePaginatedList(params);
}

export function useDatasetSummaries() {
  return useQuery({
    queryKey: ["datasetSummaries"],
    queryFn: () => api.listDatasetSummaries(),
    refetchInterval: 3000,
  });
}

export function useRealtimeSync() {
  useEntityRealtimeSync(
    queries.keys,
    "datasets/+/status",
    (topic) => topic.split("/")[1],
  );
}
