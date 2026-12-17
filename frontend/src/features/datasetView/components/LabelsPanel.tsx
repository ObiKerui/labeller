import { Button } from "@/components/ui/button";
import type { CocoCategory, CocoDataset } from "@/entities/datasets/types";
import { useAnnotationActions } from "@/features/bboxEditor/hooks/useAnnotationActions";
import { useAnnotationSelection } from "@/features/bboxEditor/hooks/useAnnotationSelection";
import { getAnnotationCategory } from "@/features/bboxEditor/lib/annotationUtils";
import { DataGridView } from "@/lib/data-view/DataGridView";
import { HashIcon, TagsIcon, XIcon } from "lucide-react";
import { LabelElement } from "./LabelsElement";

export function LabelsPanel({ dataset }: { dataset: CocoDataset }) {
  const { activeAnnotation, clearSelection } = useAnnotationSelection();
  const { updateAnnotationCategory } = useAnnotationActions();
  const category = activeAnnotation
    ? getAnnotationCategory(activeAnnotation, dataset.categories)
    : null;

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <div className="flex justify-between p-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <TagsIcon size={20} />
            {category !== null
              ? `${category?.id} ${category?.name}`
              : "Labels Panel"}
          </h2>
          <span className="text-muted-foreground flex items-center gap-2 pl-6">
            <HashIcon size={14} />
            {activeAnnotation ? activeAnnotation.properties?.cocoId : "None"}
            <span>annotation</span>
          </span>
        </div>
        <Button
          variant={"outline"}
          type="button"
          onClick={clearSelection}
          className="hover:cursor-pointer"
        >
          <XIcon />
          Deselect
        </Button>
      </div>
      <div className="flex h-full min-h-0 w-full min-w-0 flex-col gap-2 p-2">
        <DataGridView
          data={dataset.categories}
          searchable={true}
          getSearchText={(category) => `${category.id} ${category.name}`}
          columnsPerRow={2}
          columns={[]}
          showPagination={true}
          pageSize={16}
          renderItem={(cocoCategory: CocoCategory) => (
            <LabelElement
              cocoCategory={cocoCategory}
              selected={category?.id === cocoCategory.id}
              onSelect={() => {
                if (activeAnnotation)
                  updateAnnotationCategory(activeAnnotation, cocoCategory);
              }}
            />
          )}
          getRowId={(item) => `item-${item.id}`}
          loading={false}
          emptyMessage="No items selected."
        />
      </div>
    </div>
  );
}
