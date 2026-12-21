import { queries } from "./queries";

import type { Detector, ListFilters } from "./types";

import { useDetectObjects, usePaginated } from "./queries";

import { UIProvider, useUIStore } from "./stores";

export function useDetectors(filters?: ListFilters) {
  return queries.useList(filters);
}

export function useDetector(id: string | null) {
  return queries.useOne(id);
}

export function useDetectorMutations() {
  return {
    create: queries.useCreate(),
    update: queries.useUpdate(),
    remove: queries.useDelete(),
  };
}

export {
  useDetectObjects as useDetectorDetectObjects,
  usePaginated as useDetectorPaginated,
};

export { UIProvider as DetectorUIProvider, useUIStore as useDetectorUIStore };

export { columns as detectorColumns } from "./columns";

export type { Detector };
