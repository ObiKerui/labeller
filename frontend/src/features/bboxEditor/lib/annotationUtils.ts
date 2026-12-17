import type { CocoCategory } from "@/entities/datasets";
import type { EditorAnnotation } from "./annotationMapper";

export function getAnnotationCategory(
  annotation: EditorAnnotation,
  categories: CocoCategory[],
): CocoCategory | undefined {
  const categoryId = annotation.properties?.categoryId;

  if (categoryId == null) return undefined;

  return categories.find((category) => category.id === categoryId);
}

export function getAnnotationLabel(
  annotation: EditorAnnotation,
  categories: CocoCategory[],
): string {
  return getAnnotationCategory(annotation, categories)?.name ?? "Unlabelled";
}
