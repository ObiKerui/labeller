import { queries } from "./queries";

import type { Statement, ListFilters } from "./types";

import { useLatest, usePaginated } from "./queries";

import { UIProvider, useUIStore } from "./stores";

export function useStatements(filters?: ListFilters) {
  return queries.useList(filters);
}

export function useStatement(id: string | null) {
  return queries.useOne(id);
}

export function useStatementMutations() {
  return {
    create: queries.useCreate(),
    update: queries.useUpdate(),
    remove: queries.useDelete(),
  };
}

export {
  useLatest as useStatementLatest,
  usePaginated as useStatementPaginated,
};

export { UIProvider as StatementUIProvider, useUIStore as useStatementUIStore };

export { columns as statementColumns } from "./columns";

export type { Statement };
