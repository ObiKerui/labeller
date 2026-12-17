import { Button } from "@/components/ui/button";
import type { CocoImage } from "@/entities/datasets";
import { getDatasetImageUrl } from "@/entities/datasets/api";
import { useEditorStore } from "@/features/bboxEditor/hooks/useEditorStore";
import { cn } from "@/lib/utils";
import { BoxIcon } from "lucide-react";

export function BboxCount({ annotationCount }: { annotationCount: number }) {
  return (
    <span className="text-muted-foreground flex h-full items-center gap-2">
      <BoxIcon className="size-5! shrink-0" />
      {annotationCount}
    </span>
  );
}

interface ImageElementProps {
  image: CocoImage;
  selected: boolean;
  onSelect: () => void;
}

export function ImageElement({ image, selected, onSelect }: ImageElementProps) {
  const fileName = image.file_name.split(/[\\/]/).pop() || `Image ${image.id}`;
  const imageUrl = getDatasetImageUrl(image);

  const annotationCount = useEditorStore(
    (state) =>
      state.draftDataset?.annotations.filter(
        (annotation) => annotation.image_id === image.id,
      ).length ?? 0,
  );

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex h-16 w-full items-stretch justify-start gap-3 overflow-hidden p-0 text-left text-sm transition-colors hover:cursor-pointer",
        selected
          ? "border-primary bg-primary/10 ring-primary ring-1"
          : "bg-card hover:bg-muted/50",
      )}
    >
      <div className="w-20 shrink-0 self-stretch overflow-hidden">
        <img src={imageUrl} alt="" className="h-full w-full object-cover" />
      </div>

      <div className="flex h-full min-w-0 flex-1 flex-col gap-1 self-start pt-2 text-xs">
        <span>{fileName}</span>
        {annotationCount > 0 && <BboxCount annotationCount={annotationCount} />}
      </div>
    </Button>
  );
}
