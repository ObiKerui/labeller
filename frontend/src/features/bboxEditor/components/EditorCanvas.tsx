import { getDatasetImageUrl } from "@/entities/datasets/api";
import type { CocoDataset } from "@/entities/datasets/types";
import {
  OpenSeadragonAnnotator,
  OpenSeadragonViewer,
  useAnnotator,
  useAnnotations,
  useViewer,
  type ImageAnnotation,
} from "@annotorious/react";
import { useEffect, useRef } from "react";
import "@annotorious/react/annotorious-react.css";
import { useEditorStore } from "../hooks/useEditorStore";
import { EditorToolbar } from "./EditorToolbar";
import { AnnotationLabels } from "./Labels";

interface EditorCanvasProps {
  dataset: CocoDataset;
}

export function EditorCanvas({ dataset }: EditorCanvasProps) {
  const drawingEnabled = useEditorStore((state) => state.drawingEnabled);
  const labelSize = useEditorStore((state) => state.labelSize);
  const selectedImageId = useEditorStore((state) => state.selectedImageId);
  const image =
    dataset.images.find(({ id }) => id === selectedImageId) ??
    dataset.images[0];
  const imageUrl = image ? getDatasetImageUrl(image) : null;

  if (!image || !imageUrl) {
    return (
      <div className="text-muted-foreground p-6 text-sm">
        This dataset has no images.
      </div>
    );
  }

  console.log("Rendering EditorCanvas dataset:", dataset);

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
        <SyncActiveImage imageId={image.id} imageUrl={imageUrl} />
        <div className="flex w-full flex-col items-start">
          <EditorToolbar />
          <div className="relative h-[calc(100vh-9rem)] min-h-64 w-full overflow-hidden">
            <OpenSeadragonViewer
              className="h-full w-full"
              options={{
                tileSources: { type: "image", url: imageUrl },
                drawer: "canvas",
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

function SyncActiveImage({
  imageId,
  imageUrl,
}: {
  imageId: number;
  imageUrl: string;
}) {
  const annotator = useAnnotator();
  const annotations = useAnnotations<ImageAnnotation>();
  const viewer = useViewer();
  const annotationsByImageId = useEditorStore(
    (state) => state.annotationsByImageId,
  );
  const setImageAnnotations = useEditorStore(
    (state) => state.setImageAnnotations,
  );
  const currentImageId = useRef(imageId);
  const currentAnnotations = useRef(annotations);

  useEffect(() => {
    currentAnnotations.current = annotations;
  }, [annotations]);

  useEffect(() => {
    setImageAnnotations(currentImageId.current, annotations);
  }, [annotations, setImageAnnotations]);

  useEffect(() => {
    if (!annotator || !viewer || currentImageId.current === imageId) {
      return;
    }

    setImageAnnotations(currentImageId.current, currentAnnotations.current);
    currentImageId.current = imageId;
    viewer.open({ tileSource: { type: "image", url: imageUrl } });
    annotator.setAnnotations(annotationsByImageId[imageId] ?? [], true);
  }, [
    annotationsByImageId,
    annotator,
    imageId,
    imageUrl,
    setImageAnnotations,
    viewer,
  ]);

  return null;
}
