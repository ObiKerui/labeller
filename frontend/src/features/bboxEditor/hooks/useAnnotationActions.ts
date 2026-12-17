import { useAnnotationStore, useAnnotator } from "@annotorious/react";
import { useCallback } from "react";

import type { CocoCategory } from "@/entities/datasets/types";
import type { EditorAnnotation } from "../lib/annotationMapper";
import { useAnnotationSelection } from "./useAnnotationSelection";

export function useAnnotationActions() {
  const annotator = useAnnotator();
  const annotationStore = useAnnotationStore();

  const { selectedAnnotations } = useAnnotationSelection();

  const updateAnnotationCategory = useCallback(
    (annotation: EditorAnnotation, category: CocoCategory) => {
      if (!annotator) return;

      annotator.updateAnnotation({
        ...annotation,
        properties: {
          ...annotation.properties,
          categoryId: category.id,
        },
        bodies: [
          ...annotation.bodies.filter((body) => body.purpose !== "tagging"),
          {
            id: `category-${annotation.id}`,
            annotation: annotation.id,
            purpose: "tagging",
            type: "TextualBody",
            value: category.name,
          },
        ],
      });
    },
    [annotator],
  );

  const deleteSelectedAnnotations = useCallback(() => {
    if (!annotationStore) return;

    selectedAnnotations.forEach((annotation) => {
      annotationStore.deleteAnnotation(annotation.id);
    });
  }, [annotationStore, selectedAnnotations]);

  return {
    updateAnnotationCategory,
    deleteSelectedAnnotations,
  };
}
