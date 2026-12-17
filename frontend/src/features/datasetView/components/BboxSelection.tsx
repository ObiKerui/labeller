import type { EditorAnnotation } from "@/features/bboxEditor/lib/annotationMapper";
import { DataGridView } from "@/lib/data-view/DataGridView";
import { useAnnotations } from "@annotorious/react";
import { BBoxAnnotation } from "./BBoxAnnotation";

interface BboxSelectionProps {
  searchable?: boolean;
  columnsPerRow?: 1 | 2 | 3 | 4;
  showPagination?: boolean;
}

export function BboxSelection({
  searchable = false,
  columnsPerRow = 1,
  showPagination = false,
}: BboxSelectionProps) {
  const annotations = useAnnotations<EditorAnnotation>();

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col gap-2 p-2">
      <DataGridView
        data={annotations}
        searchable={searchable}
        columnsPerRow={columnsPerRow}
        columns={[]}
        showPagination={showPagination}
        renderItem={(annotation: EditorAnnotation) => (
          <BBoxAnnotation annotation={annotation} />
        )}
        getRowId={(annotation) =>
          String(annotation.properties?.cocoId ?? annotation.id)
        }
        loading={false}
        emptyMessage="No items selected."
      />
    </div>
  );
}
