import { createScopedImmerStore } from "@/lib/createScopedStore";
import type { ImageAnnotation } from "@annotorious/react";
import type { CocoAnnotation, CocoDataset } from "@/entities/datasets/types";

export type LabelSize = "small" | "medium" | "large";

interface EditorState {
  drawingEnabled: boolean;
  setDrawingEnabled: (enabled: boolean) => void;
  labelSize: LabelSize;
  setLabelSize: (size: LabelSize) => void;
  selectedImageId: number | null;
  setSelectedImageId: (imageId: number | null) => void;
  annotationsByImageId: Record<number, ImageAnnotation[]>;
  setImageAnnotations: (
    imageId: number,
    annotations: ImageAnnotation[],
  ) => void;
  draftDatasetId: string | null;
  draftDataset: CocoDataset | null;
  isDraftDirty: boolean;
  initializeDraft: (datasetId: string, dataset: CocoDataset) => void;
  updateDraftAnnotations: (annotations: CocoAnnotation[]) => void;
  markDraftSaved: (dataset: CocoDataset) => void;
}

export const { Provider: EditorStoreProvider, useScopedStore: useEditorStore } =
  createScopedImmerStore<EditorState>((set) => ({
    drawingEnabled: false,
    labelSize: "medium",
    selectedImageId: null,
    annotationsByImageId: {},
    draftDatasetId: null,
    draftDataset: null,
    isDraftDirty: false,
    setDrawingEnabled: (enabled) =>
      set((state) => {
        state.drawingEnabled = enabled;
      }),
    setLabelSize: (size) =>
      set((state) => {
        state.labelSize = size;
      }),
    setSelectedImageId: (imageId) =>
      set((state) => {
        state.selectedImageId = imageId;
      }),
    setImageAnnotations: (imageId, annotations) =>
      set((state) => {
        state.annotationsByImageId[imageId] = annotations;
      }),
    initializeDraft: (datasetId, dataset) =>
      set((state) => {
        if (state.draftDatasetId === datasetId) {
          return;
        }

        state.draftDatasetId = datasetId;
        state.draftDataset = structuredClone(dataset);
        state.isDraftDirty = false;
      }),
    updateDraftAnnotations: (annotations) =>
      set((state) => {
        if (!state.draftDataset) {
          return;
        }

        state.draftDataset.annotations = structuredClone(annotations);
        state.isDraftDirty = true;
      }),
    markDraftSaved: (dataset) =>
      set((state) => {
        state.draftDataset = structuredClone(dataset);
        state.isDraftDirty = false;
      }),
  }));
