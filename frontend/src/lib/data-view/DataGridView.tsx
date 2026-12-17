import type { ReactNode } from "react";
import type { DefaultPaginationProps } from "./DefaultPagination";
import { useState } from "react";

import {
  type ColumnDef,
  type RowData,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import { dataViewFeatures } from "./dataViewFeatures";
import { DefaultPagination } from "./DefaultPagination";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DataGridViewProps<TData extends RowData> {
  data: TData[];
  columns: ColumnDef<typeof dataViewFeatures, TData>[];

  renderItem: (item: TData) => ReactNode;

  loading?: boolean;
  emptyMessage?: string;

  searchable?: boolean;
  searchPlaceholder?: string;
  getSearchText?: (item: TData) => string;

  selectable?: boolean;

  showPagination?: boolean;
  renderPagination?: (props: DefaultPaginationProps) => ReactNode;
  pageSize?: number;

  columnsPerRow?: 1 | 2 | 3 | 4;

  getRowId?: (item: TData) => string;
}

export function DataGridView<TData extends RowData>({
  data,
  columns,
  renderItem,
  loading = false,
  emptyMessage = "No results.",
  searchable = true,
  searchPlaceholder = "Search...",
  getSearchText,
  selectable = false,
  showPagination = true,
  renderPagination,
  pageSize = 12,
  columnsPerRow = 3,
  getRowId,
}: DataGridViewProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const filteredData =
    globalFilter.trim() && getSearchText
      ? data.filter((item) =>
          getSearchText(item)
            .toLowerCase()
            .includes(globalFilter.trim().toLowerCase()),
        )
      : data;

  const table = useTable({
    features: dataViewFeatures,

    data: filteredData,
    columns,

    state: {
      sorting,
      rowSelection,
    },

    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,

    enableRowSelection: selectable,

    getRowId: getRowId ? (item) => getRowId(item) : undefined,

    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize,
      },
    },
  });

  const rows = table.getRowModel().rows;
  const displayedRows = showPagination
    ? rows
    : table.getPrePaginatedRowModel().rows;

  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  };

  const paginationProps: DefaultPaginationProps = {
    pageIndex: table.state.pagination.pageIndex,
    pageCount: table.getPageCount(),
    canPreviousPage: table.getCanPreviousPage(),
    canNextPage: table.getCanNextPage(),
    previousPage: () => table.previousPage(),
    nextPage: () => table.nextPage(),
    goToPage: (page) => table.setPageIndex(page),
  };

  if (loading) {
    return (
      <div className="text-muted-foreground rounded-lg border p-8 text-center text-sm">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {searchable && getSearchText && (
        <div className="flex shrink-0 items-center justify-between gap-4">
          <Input
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(event) => {
              setGlobalFilter(event.target.value);
              table.setPageIndex(0);
            }}
            className="max-w-sm"
          />

          {selectable && (
            <div className="text-muted-foreground text-sm">
              {table.getSelectedRowModel().rows.length} selected
            </div>
          )}
        </div>
      )}

      <ScrollArea className="min-h-0 flex-1">
        <div className="p-1">
          {displayedRows.length === 0 ? (
            <div className="text-muted-foreground rounded-lg border p-8 text-center text-sm">
              {emptyMessage}
            </div>
          ) : (
            <div className={`grid gap-4 ${gridClasses[columnsPerRow]}`}>
              {displayedRows.map((row) => (
                <div key={row.id} className="relative">
                  {selectable && (
                    <div className="absolute top-3 right-3 z-10">
                      <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(checked) =>
                          row.toggleSelected(!!checked)
                        }
                        aria-label="Select item"
                      />
                    </div>
                  )}

                  {renderItem(row.original)}
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
      {showPagination && (
        <div className="mt-auto flex shrink-0 items-center justify-between">
          <div className="text-muted-foreground text-sm">
            {table.getFilteredRowModel().rows.length} results
          </div>

          {renderPagination ? (
            renderPagination(paginationProps)
          ) : (
            <DefaultPagination {...paginationProps} />
          )}
        </div>
      )}
    </div>
  );
}
