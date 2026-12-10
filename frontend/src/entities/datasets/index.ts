import { queries } from "./queries";

import type { ListFilters } from "./types";

import { useCocoDataset, usePaginated, useDatasetSummaries } from "./queries";

import { UIProvider, useUIStore } from "./stores";

export function useDatasets(filters?: ListFilters) {
  return queries.useList(filters);
}

export function useDataset(id: string | null) {
  return queries.useOne(id);
}

export function useDatasetMutations() {
  return {
    create: queries.useCreate(),
    update: queries.useUpdate(),
    remove: queries.useDelete(),
  };
}

export {
  useCocoDataset,
  usePaginated as useDatasetPaginated,
  useDatasetSummaries,
};

export { UIProvider as DatasetUIProvider, useUIStore as useDatasetUIStore };

export { columns as datasetColumns } from "./columns";

export type {
  CocoAnnotation,
  CocoCategory,
  CocoDataset,
  CocoDatasetInfo,
  CocoImage,
  CocoLicense,
  CocoSegmentation,
  Dataset,
  DatasetSummary,
} from "./types";
