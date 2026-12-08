import { useSelection, type ImageAnnotation } from "@annotorious/react";

interface BBoxAnnotationProps {
  annotation: ImageAnnotation;
}

export function BBoxAnnotation({ annotation }: BBoxAnnotationProps) {
  const { selected } = useSelection<ImageAnnotation>();
  const isSelected = selected.some(
    ({ annotation: selectedAnnotation }) =>
      selectedAnnotation.id === annotation.id,
  );
  const label =
    annotation.bodies.find((body) => body.value?.trim())?.value?.trim() ??
    "Box";

  return (
    <article
      aria-current={isSelected ? "true" : undefined}
      className={`rounded-md border p-3 transition-colors ${
        isSelected
          ? "border-primary bg-primary/10 ring-primary ring-1"
          : "bg-card hover:bg-muted/50"
      }`}
    >
      <p className="truncate text-sm font-medium">{label}</p>
    </article>
  );
}
