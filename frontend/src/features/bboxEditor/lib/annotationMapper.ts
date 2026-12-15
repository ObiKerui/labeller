import type { CocoAnnotation, CocoCategory } from "@/entities/datasets/types";
import { ShapeType, type ImageAnnotation } from "@annotorious/react";

export function cocoAnnotationsToImageAnnotations(
  annotations: CocoAnnotation[],
  categories: CocoCategory[],
): ImageAnnotation[] {
  const categoriesById = new Map(
    categories.map((category) => [category.id, category]),
  );

  return annotations.map((annotation) => {
    const id = String(annotation.id);
    const [x, y, width, height] = annotation.bbox;
    const category = categoriesById.get(annotation.category_id);

    return {
      id,
      bodies: category
        ? [
            {
              id: `category-${id}`,
              annotation: id,
              purpose: "tagging",
              type: "TextualBody",
              value: category.name,
            },
          ]
        : [],
      target: {
        annotation: id,
        selector: {
          type: ShapeType.RECTANGLE,
          geometry: {
            x,
            y,
            w: width,
            h: height,
            bounds: {
              minX: x,
              minY: y,
              maxX: x + width,
              maxY: y + height,
            },
          },
        },
      },
    };
  });
}
