import shipsImage from "@/assets/ships.png";
import {
  OpenSeadragonAnnotator,
  OpenSeadragonViewer,
} from "@annotorious/react";
import "@annotorious/react/annotorious-react.css";
import { useEditorStore } from "../hooks/useEditorStore";
import { EditorToolbar } from "./EditorToolbar";
import { AnnotationLabels } from "./Labels";

export function EditorCanvas() {
  const drawingEnabled = useEditorStore((state) => state.drawingEnabled);
  const labelSize = useEditorStore((state) => state.labelSize);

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
        <div className="flex w-full flex-col items-start">
          <EditorToolbar />
          <div className="relative h-[calc(100vh-9rem)] min-h-64 w-full overflow-hidden">
            <OpenSeadragonViewer
              className="h-full w-full"
              options={{
                tileSources: { type: "image", url: shipsImage },
                gestureSettingsMouse: { clickToZoom: false },
                showNavigationControl: false,
                showNavigator: false,
              }}
            />
            <AnnotationLabels size={labelSize} />
          </div>
        </div>
      </OpenSeadragonAnnotator>
    </div>
  );
}
