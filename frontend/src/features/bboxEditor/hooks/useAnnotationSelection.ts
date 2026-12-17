import { useCallback } from "react";
import { useAnnotator, useSelection } from "@annotorious/react";

import type { EditorAnnotation } from "../lib/annotationMapper";

export function useAnnotationSelection() {
  const annotator = useAnnotator();
  const { selected } = useSelection<EditorAnnotation>();

  const selectedAnnotations = selected.map(({ annotation }) => annotation);

  const activeAnnotation = selectedAnnotations[0] ?? null;

  const selectAnnotation = useCallback(
    (annotationId: string) => {
      annotator?.setSelected(annotationId);
    },
    [annotator],
  );

  const clearSelection = useCallback(() => {
    annotator?.setSelected(undefined);
  }, [annotator]);

  const isSelected = useCallback(
    (annotationId: string) =>
      selectedAnnotations.some((annotation) => annotation.id === annotationId),
    [selectedAnnotations],
  );

  return {
    selectedAnnotations,
    activeAnnotation,
    selectAnnotation,
    clearSelection,
    isSelected,
  };
}
