import { DataGridView } from "@/lib/data-view/DataGridView";
import { useAnnotations, type ImageAnnotation } from "@annotorious/react";
import { BBoxAnnotation } from "./BBoxAnnotation";

export function Selection() {
  const annotations = useAnnotations();

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-2 p-2">
      <DataGridView
        data={annotations}
        searchable={false}
        columnsPerRow={1}
        columns={[]}
        renderItem={(annotation: ImageAnnotation) => (
          <BBoxAnnotation annotation={annotation} />
        )}
        getRowId={(annotation) => annotation.id}
        loading={false}
        emptyMessage="No items selected."
      />
    </div>
  );
}
