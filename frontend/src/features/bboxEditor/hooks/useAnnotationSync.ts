import { useAnnotations, useAnnotator } from "@annotorious/react";
import { useCallback, useEffect, useRef } from "react";

import { useEditorStore } from "../hooks/useEditorStore";
import { imageAnnotationsToCoco } from "../lib/annotationMapper";

import type { EditorAnnotation } from "../lib/annotationMapper";

export function useAnnotationSync() {
  const annotator = useAnnotator();
  const annotations = useAnnotations<EditorAnnotation>();

  const updateImageAnnotations = useEditorStore(
    (state) => state.updateImageAnnotations,
  );

  const allocateNextAnnotationId = useEditorStore(
    (state) => state.allocateNextAnnotationId,
  );

  const annotationsRef = useRef(annotations);
  const activeImageIdRef = useRef<number | null>(null);

  // Keep the latest annotations available to saveAnnotations.
  useEffect(() => {
    annotationsRef.current = annotations;
  }, [annotations]);

  // Give newly created annotations their COCO ID.
  const handleCreateAnnotation = useCallback(
    (annotation: unknown) => {
      const editorAnnotation = annotation as EditorAnnotation;

      // Existing annotations already have a COCO ID.
      if (editorAnnotation.properties?.cocoId !== undefined) {
        return;
      }

      const cocoId = allocateNextAnnotationId();

      annotator?.updateAnnotation({
        ...editorAnnotation,
        properties: {
          ...editorAnnotation.properties,
          cocoId,
          categoryId: undefined, // Set categoryId to undefined for new annotations
        },
      });
    },
    [allocateNextAnnotationId, annotator],
  );

  // Subscribe to newly created annotations.
  useEffect(() => {
    if (!annotator) return;

    annotator.on("createAnnotation", handleCreateAnnotation);

    return () => {
      annotator.off("createAnnotation", handleCreateAnnotation);
    };
  }, [annotator, handleCreateAnnotation]);

  // Save the current annotations into the COCO draft.
  const saveAnnotations = useCallback(
    (imageId: number) => {
      const currentAnnotations = annotationsRef.current;

      // Wait until every annotation has a COCO ID.
      if (
        currentAnnotations.some(
          (annotation) => annotation.properties?.cocoId === undefined,
        )
      ) {
        return;
      }

      const cocoAnnotations = imageAnnotationsToCoco(
        currentAnnotations,
        imageId,
      );

      updateImageAnnotations(imageId, cocoAnnotations);
    },
    [updateImageAnnotations],
  );

  const setActiveImageId = useCallback((imageId: number) => {
    activeImageIdRef.current = imageId;
  }, []);

  // Persist changes made through Annotorious.
  useEffect(() => {
    const imageId = activeImageIdRef.current;

    if (imageId === null) return;

    saveAnnotations(imageId);
  }, [annotations, saveAnnotations]);

  return {
    saveAnnotations,
    setActiveImageId,
  };
}
