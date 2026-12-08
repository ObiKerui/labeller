import { createScopedImmerStore } from "@/lib/createScopedStore";

export type LabelSize = "small" | "medium" | "large";

interface EditorState {
  drawingEnabled: boolean;
  setDrawingEnabled: (enabled: boolean) => void;
  labelSize: LabelSize;
  setLabelSize: (size: LabelSize) => void;
}

export const { Provider: EditorStoreProvider, useScopedStore: useEditorStore } =
  createScopedImmerStore<EditorState>((set) => ({
    drawingEnabled: true,
    labelSize: "medium",
    setDrawingEnabled: (enabled) =>
      set((state) => {
        state.drawingEnabled = enabled;
      }),
    setLabelSize: (size) =>
      set((state) => {
        state.labelSize = size;
      }),
  }));
