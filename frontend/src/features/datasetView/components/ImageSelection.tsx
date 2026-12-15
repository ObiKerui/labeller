import { type CocoDataset, type CocoImage } from "@/entities/datasets";
import { DataGridView } from "@/lib/data-view/DataGridView";
import { useEditorStore } from "@/features/bboxEditor/hooks/useEditorStore";
import { ImageElement } from "./ImageElement";

interface ImageSelectionProps {
  dataset: CocoDataset;
  searchable?: boolean;
  columnsPerRow?: 1 | 2 | 3 | 4;
  showPagination?: boolean;
}

export function ImageSelection({
  dataset,
  searchable = false,
  columnsPerRow = 1,
  showPagination = false,
}: ImageSelectionProps) {
  const selectedImageId = useEditorStore((state) => state.selectedImageId);
  const setSelectedImageId = useEditorStore(
    (state) => state.setSelectedImageId,
  );
  const activeImageId = selectedImageId ?? dataset.images[0]?.id;

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col gap-2 p-2">
      <DataGridView
        data={dataset.images}
        searchable={searchable}
        columnsPerRow={columnsPerRow}
        columns={[]}
        showPagination={showPagination}
        pageSize={8}
        renderItem={(image: CocoImage) => (
          <ImageElement
            image={image}
            selected={image.id === activeImageId}
            onSelect={() => setSelectedImageId(image.id)}
          />
        )}
        getRowId={(image) => `image-${image.id}`}
        loading={false}
        emptyMessage="No items selected."
      />
    </div>
  );
}
