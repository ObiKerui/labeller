import type { DataViewFeatures } from "@/lib/data-view/dataViewFeatures";
import { type ColumnDef } from "@tanstack/react-table";
import type { Dataset } from "./types";

export const columns: ColumnDef<DataViewFeatures, Dataset>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "enabled",
    header: "Enabled",
  },
];
