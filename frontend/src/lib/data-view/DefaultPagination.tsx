import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface DefaultPaginationInputProps {
  pageIndex: number;
  pageCount: number;
  goToPage: (page: number) => void;
}

export function DefaultPaginationInput({
  pageIndex,
  pageCount,
  goToPage,
}: DefaultPaginationInputProps) {
  const [pageInput, setPageInput] = useState<string | null>(null);

  const displayedPage = pageInput ?? String(pageIndex + 1);

  return (
    <Input
      type="text"
      inputMode="numeric"
      value={displayedPage}
      onChange={(event) => {
        setPageInput(event.target.value.replace(/\D/g, ""));
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          const page = Number(pageInput);

          if (pageInput && page >= 1 && page <= pageCount) {
            goToPage(page - 1);
          }

          setPageInput(null);
        }
      }}
      onBlur={() => setPageInput(null)}
      className="h-8 w-14 text-center"
    />
  );
}

export interface DefaultPaginationProps {
  pageIndex: number;
  pageCount: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  previousPage: () => void;
  nextPage: () => void;
  goToPage: (page: number) => void;
}

export function DefaultPagination({
  pageIndex,
  pageCount,
  canPreviousPage,
  canNextPage,
  previousPage,
  nextPage,
  goToPage,
}: DefaultPaginationProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={previousPage}
        disabled={!canPreviousPage}
        className="hover:cursor-pointer"
      >
        Previous
      </Button>

      <span className="text-muted-foreground text-sm">Page</span>

      <DefaultPaginationInput
        pageIndex={pageIndex}
        pageCount={pageCount}
        goToPage={goToPage}
      />

      <span className="text-muted-foreground text-sm">of {pageCount}</span>

      <Button
        variant="outline"
        size="sm"
        onClick={nextPage}
        disabled={!canNextPage}
        className="hover:cursor-pointer"
      >
        Next
      </Button>
    </div>
  );
}
