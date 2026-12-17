import type { CocoAnnotation, CocoCategory } from "@/entities/datasets/types";
import { ShapeType, type ImageAnnotation } from "@annotorious/react";

export interface EditorAnnotation extends ImageAnnotation {
  properties?: {
    cocoId?: number;
    categoryId?: number;
  };
}

export function imageAnnotationsToCoco(
  annotations: EditorAnnotation[],
  imageId: number,
): CocoAnnotation[] {
  return annotations.map((annotation) => {
    const cocoId = annotation.properties?.cocoId;

    if (cocoId === undefined) {
      throw new Error(`Annotation ${annotation.id} is missing its COCO ID.`);
    }

    const { minX, minY, maxX, maxY } =
      annotation.target.selector.geometry.bounds;

    const width = maxX - minX;
    const height = maxY - minY;

    return {
      id: cocoId,
      image_id: imageId,
      category_id: annotation.properties?.categoryId ?? 0,
      bbox: [minX, minY, width, height],
      area: width * height,
      segmentation: [],
      iscrowd: 0,
    };
  });
}

export function cocoAnnotationsToImageAnnotations(
  annotations: CocoAnnotation[],
  categories: CocoCategory[],
): EditorAnnotation[] {
  const categoriesById = new Map(
    categories.map((category) => [category.id, category]),
  );

  return annotations.map((annotation) => {
    const id = crypto.randomUUID();
    const [x, y, width, height] = annotation.bbox;
    const category = categoriesById.get(annotation.category_id);

    return {
      id,
      properties: {
        cocoId: annotation.id,
        categoryId: annotation.category_id,
      },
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
