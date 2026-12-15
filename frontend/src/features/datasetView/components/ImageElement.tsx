import { Button } from "@/components/ui/button";
import type { CocoImage } from "@/entities/datasets";
import { getDatasetImageUrl } from "@/entities/datasets/api";
import { cn } from "@/lib/utils";

interface ImageElementProps {
  image: CocoImage;
  selected: boolean;
  onSelect: () => void;
}

// export function ImageElement({
//   image,
//   selected,
//   onSelect,
// }: ImageElementProps) {
//   const fileName = image.file_name.split(/[\\/]/).pop() || `Image ${image.id}`;

//   return (
//     <button
//       type="button"
//       aria-pressed={selected}
//       onClick={onSelect}
//       className={`w-full rounded-md border p-3 text-left text-sm transition-colors ${
//         selected
//           ? "border-primary bg-primary/10 ring-primary ring-1"
//           : "bg-card hover:bg-muted/50"
//       }`}
//     >
//       <span className="block truncate">{fileName}</span>
//     </button>
//   );
// }

export function ImageElement({ image, selected, onSelect }: ImageElementProps) {
  const fileName = image.file_name.split(/[\\/]/).pop() || `Image ${image.id}`;
  const imageUrl = getDatasetImageUrl(image);

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex h-20 w-full items-stretch justify-start gap-3 overflow-hidden p-0 text-left text-sm transition-colors hover:cursor-pointer",
        selected
          ? "border-primary bg-primary/10 ring-primary ring-1"
          : "bg-card hover:bg-muted/50",
      )}
    >
      <div className="w-20 shrink-0 self-stretch overflow-hidden">
        <img
          src={imageUrl}
          alt={fileName}
          className="h-full w-full object-cover"
        />
      </div>

      <span className="min-w-0 flex-1 self-start truncate pt-3 font-medium">
        {fileName}
      </span>
    </Button>
  );
}
