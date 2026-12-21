import { getDatasetImageUrl } from "@/entities/datasets/api";
import type { CocoDataset } from "@/entities/datasets/types";
import { cn } from "@/lib/utils";
import {
  OpenSeadragonAnnotator,
  OpenSeadragonViewer,
  useSelection,
} from "@annotorious/react";
import "@annotorious/react/annotorious-react.css";
import { useMemo } from "react";
import { useEditorStore } from "../hooks/useEditorStore";
import { EditorToolbar } from "./EditorToolbar";
import { AnnotationLabels } from "./Labels";
import { SyncActiveImage } from "./SyncActiveImage";

interface EditorCanvasProps {
  dataset: CocoDataset;
}

export function EditorCanvas({ dataset }: EditorCanvasProps) {
  const { selected } = useSelection();
  const hasSelection = selected.length > 0;

  const drawingEnabled = useEditorStore((state) => state.drawingEnabled);
  const labelSize = useEditorStore((state) => state.labelSize);
  const selectedImageId = useEditorStore((state) => state.selectedImageId);
  const image =
    dataset.images.find(({ id }) => id === selectedImageId) ??
    dataset.images[0];
  const imageUrl = image ? getDatasetImageUrl(image, "full") : null;

  const options = useMemo(
    () => ({
      tileSources: { type: "image" as const, url: imageUrl },
      drawer: "canvas" as const,
      gestureSettingsMouse: { clickToZoom: false },
      showNavigationControl: false,
      showNavigator: false,
    }),
    [imageUrl],
  );

  if (!image || !imageUrl) {
    return (
      <div className="text-muted-foreground p-6 text-sm">
        This dataset has no images.
      </div>
    );
  }

  return (
    <div className="bbox-editor-canvas flex h-full min-h-0 w-full flex-col items-start p-4">
      <OpenSeadragonAnnotator
        tool="rectangle"
        drawingMode="drag"
        drawingEnabled={drawingEnabled}
        onInitError={(error) => {
          console.error("Failed to initialize the bbox editor viewer", error);
        }}
      >
        <SyncActiveImage
          dataset={dataset}
          imageId={image.id}
          imageUrl={imageUrl}
        />
        <div className="flex w-full flex-col items-start">
          <EditorToolbar dataset={dataset} />
          <div className="relative h-[calc(100vh-9rem)] min-h-64 w-full overflow-hidden">
            <OpenSeadragonViewer
              className={cn("h-full w-full", {
                "cursor-move": hasSelection,
                "cursor-crosshair": drawingEnabled && !hasSelection,
                "cursor-grab": !drawingEnabled && !hasSelection,
              })}
              options={options}
            />
            <AnnotationLabels size={labelSize} />
          </div>
        </div>
      </OpenSeadragonAnnotator>
    </div>
  );
}
