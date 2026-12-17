import type { CocoCategory } from "@/entities/datasets/types";
import { cn } from "@/lib/utils";
import { IdCardLanyardIcon } from "lucide-react";

interface LabelElementProps {
  cocoCategory: CocoCategory;
  selected: boolean;
  onSelect: () => void;
}

export function LabelElement({
  cocoCategory,
  selected,
  onSelect,
}: LabelElementProps) {
  const id = cocoCategory.id;
  const fileName = cocoCategory.name;
  const group = cocoCategory.supercategory;

  return (
    <div
      onClick={onSelect}
      className={cn(
        "flex w-full items-stretch justify-start gap-3 overflow-hidden rounded-sm p-2 text-left text-sm transition-colors hover:cursor-pointer",
        selected
          ? "border-primary bg-primary/10 ring-primary ring-1"
          : "bg-card hover:bg-muted/50",
      )}
    >
      <div className="flex items-center justify-center gap-2 pl-3">
        <IdCardLanyardIcon size={18} />
        <div className="flex min-w-0 flex-col font-medium">
          <span>
            {id}: {fileName}
          </span>
          <span className="text-muted-foreground">{group}</span>
        </div>
      </div>
    </div>
  );
}
