import type { AxiosInstance } from "axios";
import { apiClient } from "./apiClient";

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginatedParams {
  skip: number;
  limit: number;
}

export function createRestResource<
  T,
  TCreate = Partial<T>,
  TUpdate = Partial<T>,
>(
  resource: string,
  client: AxiosInstance = apiClient,
  extensions: Record<string, unknown> = {},
) {
  const base = `/${resource}`;

  return {
    list: (params?: object) =>
      client.get<T[]>(base, { params }).then((r) => r.data),
    listPaginated: (params: PaginatedParams & object) =>
      client.get<PaginatedResponse<T>>(base, { params }).then((r) => r.data),
    get: (id: string) => client.get<T>(`${base}/${id}`).then((r) => r.data),
    create: (body: TCreate) => client.post<T>(base, body).then((r) => r.data),
    update: (id: string, body: TUpdate) =>
      client.patch<T>(`${base}/${id}`, body).then((r) => r.data),
    remove: (id: string) =>
      client.delete<void>(`${base}/${id}`).then((r) => r.data),

    ...extensions,
  };
}
