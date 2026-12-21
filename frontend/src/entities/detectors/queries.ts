import { createEntityQueries } from "@/lib/createEntityQueries";
import { useEntityRealtimeSync } from "@/lib/useEntityRealtimeSync";
import { useMutation } from "@tanstack/react-query";
import { api } from "./api";
import type { DetectionRequest, Detector, ListFilters } from "./types";

export const queries = createEntityQueries<Detector>("detectors", api);

export function usePaginated(
  params: { skip: number; limit: number } & ListFilters,
) {
  return queries.usePaginatedList(params);
}

export function useDetectObjects() {
  return useMutation({
    mutationFn: (request: DetectionRequest) => api.detectObjects(request),
  });
}

export function useRealtimeSync() {
  useEntityRealtimeSync(
    queries.keys,
    "detectors/+/status",
    (topic) => topic.split("/")[1],
  );
}
