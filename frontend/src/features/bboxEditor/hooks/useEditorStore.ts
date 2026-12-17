import { createScopedImmerStore } from "@/lib/createScopedStore";
import type { CocoAnnotation, CocoDataset } from "@/entities/datasets/types";

export type LabelSize = "small" | "medium" | "large";

interface EditorState {
  drawingEnabled: boolean;
  setDrawingEnabled: (enabled: boolean) => void;
  labelSize: LabelSize;
  setLabelSize: (size: LabelSize) => void;
  selectedImageId: number | null;
  setSelectedImageId: (imageId: number | null) => void;

  nextAnnotationId: number;
  allocateNextAnnotationId: () => number;

  draftDatasetId: string | null;
  draftDataset: CocoDataset | null;
  isDraftDirty: boolean;

  initializeDraft: (datasetId: string, dataset: CocoDataset) => void;
  updateImageAnnotations: (
    image_id: number,
    annotations: CocoAnnotation[],
  ) => void;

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
    nextAnnotationId: 1,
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
    initializeDraft: (datasetId, dataset) =>
      set((state) => {
        if (state.draftDatasetId === datasetId) {
          return;
        }

        state.draftDatasetId = datasetId;
        state.draftDataset = structuredClone(dataset);
        state.isDraftDirty = false;

        state.nextAnnotationId =
          Math.max(0, ...dataset.annotations.map(({ id }) => id)) + 1;
      }),
    updateImageAnnotations: (image_id, annotations) =>
      set((state) => {
        if (!state.draftDataset) {
          return;
        }

        state.draftDataset.annotations = [
          ...state.draftDataset.annotations.filter(
            (ann) => ann.image_id !== image_id,
          ),
          ...annotations,
        ];
        state.isDraftDirty = true;
      }),

    allocateNextAnnotationId: () => {
      let id = 0;

      set((state) => {
        id = state.nextAnnotationId++;
      });

      return id;
    },
    markDraftSaved: (dataset) =>
      set((state) => {
        state.draftDataset = structuredClone(dataset);
        state.isDraftDirty = false;
      }),
  }));
