import { apiClient } from "@/lib/apiClient";
import { createRestResource } from "@/lib/createRestResource";
import type { Bill } from "./types";

export const api = {
  ...createRestResource<Bill>("bills"),

  listByUserId: (userId: string) =>
    apiClient
      .get<Bill[]>(`/users/${userId}/bills`)
      .then((r) => r.data),
};
