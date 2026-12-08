import type { DataViewFeatures } from "@/lib/data-view/dataViewFeatures";
import { type ColumnDef } from "@tanstack/react-table";
import type { {{Singular}} } from "./types";

export const columns: ColumnDef<DataViewFeatures, {{Singular}}>[] = [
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
