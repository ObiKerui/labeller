import type { CocoImage } from "@/entities/datasets";

interface ImageElementProps {
  image: CocoImage;
  selected: boolean;
  onSelect: () => void;
}

export function ImageElement({
  image,
  selected,
  onSelect,
}: ImageElementProps) {
  const fileName = image.file_name.split(/[\\/]/).pop() || `Image ${image.id}`;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`w-full rounded-md border p-3 text-left text-sm transition-colors ${
        selected
          ? "border-primary bg-primary/10 ring-primary ring-1"
          : "bg-card hover:bg-muted/50"
      }`}
    >
      <span className="block truncate">{fileName}</span>
    </button>
  );
}
