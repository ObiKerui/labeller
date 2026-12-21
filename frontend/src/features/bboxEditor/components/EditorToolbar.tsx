import type { CocoDataset } from "@/entities/datasets/types";
import { useEditorStore } from "../hooks/useEditorStore";
import { AddBoxButton } from "./AddBox";
import { DeleteSelectedAnnotationsButton } from "./DeleteSelected";
import { ZoomControls } from "./EditorZoomControls";
import { AutoLabelControl } from "@/features/autoLabeller/components/AutoLabelControl";

export function EditorToolbar({ dataset }: { dataset: CocoDataset }) {
  const drawingEnabled = useEditorStore((state) => state.drawingEnabled);
  const setDrawingEnabled = useEditorStore((state) => state.setDrawingEnabled);
  const labelSize = useEditorStore((state) => state.labelSize);
  const setLabelSize = useEditorStore((state) => state.setLabelSize);

  return (
    <div className="border-muted-foreground/20 bg-background flex w-full flex-wrap items-center justify-start gap-2 rounded-sm border p-1 px-2">
      <AddBoxButton
        drawingEnabled={drawingEnabled}
        onDrawingEnabledChange={setDrawingEnabled}
      />
      <label className="flex items-center gap-2 text-sm">
        <span>Label size</span>
        <select
          aria-label="Box label size"
          className="border-input bg-background h-9 rounded-md border px-2"
          value={labelSize}
          onChange={(event) => {
            const nextSize = event.currentTarget.value;
            if (
              nextSize === "small" ||
              nextSize === "medium" ||
              nextSize === "large"
            ) {
              setLabelSize(nextSize);
            }
          }}
        >
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </select>
      </label>
      <ZoomControls />
      <DeleteSelectedAnnotationsButton />
      <AutoLabelControl dataset={dataset} />
    </div>
  );
}
