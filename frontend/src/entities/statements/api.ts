import { apiClient } from "@/lib/apiClient";
import { createRestResource } from "@/lib/createRestResource";
import type { Statement, StatementDetails } from "./types";

export const api = {
  ...createRestResource<StatementDetails>("statements"),

  latest: () =>
    apiClient.get<Statement[]>(`/statements/latest`).then((r) => r.data),
};
