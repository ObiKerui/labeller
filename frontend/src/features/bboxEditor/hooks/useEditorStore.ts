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

  draftRevision: number;
  markDraftSaved: (dataset: CocoDataset, savedRevision: number) => void;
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
    // updateImageAnnotations: (image_id, annotations) =>
    //   set((state) => {
    //     if (!state.draftDataset) {
    //       return;
    //     }

    //     state.draftDataset.annotations = [
    //       ...state.draftDataset.annotations.filter(
    //         (ann) => ann.image_id !== image_id,
    //       ),
    //       ...annotations,
    //     ];
    //     state.isDraftDirty = true;
    //     state.draftRevision++;
    //   }),

    updateImageAnnotations: (image_id, annotations) =>
      set((state) => {
        if (!state.draftDataset) return;

        const existingAnnotations = state.draftDataset.annotations.filter(
          (ann) => ann.image_id === image_id,
        );

        if (
          JSON.stringify(existingAnnotations) === JSON.stringify(annotations)
        ) {
          return;
        }

        state.draftDataset.annotations = [
          ...state.draftDataset.annotations.filter(
            (ann) => ann.image_id !== image_id,
          ),
          ...annotations,
        ];

        state.isDraftDirty = true;
        state.draftRevision++;
      }),

    allocateNextAnnotationId: () => {
      let id = 0;

      set((state) => {
        id = state.nextAnnotationId++;
      });

      return id;
    },
    draftRevision: 0,
    markDraftSaved: (dataset, savedRevision) =>
      set((state) => {
        state.draftDatasetId = dataset.id;

        if (state.draftRevision === savedRevision) {
          state.draftDataset = structuredClone(dataset);
          state.isDraftDirty = false;
        }
      }),
  }));
