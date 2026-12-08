import type { DataViewFeatures } from "@/lib/data-view/dataViewFeatures";
import { type ColumnDef } from "@tanstack/react-table";
import type { Statement } from "./types";

export const columns: ColumnDef<DataViewFeatures, Statement>[] = [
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
