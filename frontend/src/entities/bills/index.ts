import { queries } from "./queries";

import type { Bill, ListFilters } from "./types";

import { useByUserId, usePaginated } from "./queries";

import { UIProvider, useUIStore } from "./stores";

export function useBills(filters?: ListFilters) {
  return queries.useList(filters);
}

export function useBill(id: string | null) {
  return queries.useOne(id);
}

export function useBillMutations() {
  return {
    create: queries.useCreate(),
    update: queries.useUpdate(),
    remove: queries.useDelete(),
  };
}

export {
  useByUserId as useBillByUserId,
  usePaginated as useBillPaginated,
};

export {
  UIProvider as BillUIProvider,
  useUIStore as useBillUIStore,
};

export { columns as billColumns } from "./columns";

export type { Bill };