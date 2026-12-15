import { getDatasetImageUrl } from "@/entities/datasets/api";
import { cocoAnnotationsToImageAnnotations } from "../lib/annotationMapper";
import type { CocoDataset } from "@/entities/datasets/types";
import {
  OpenSeadragonAnnotator,
  OpenSeadragonViewer,
  useAnnotator,
  useAnnotations,
  useViewer,
  type ImageAnnotation,
} from "@annotorious/react";
import { useEffect, useMemo, useRef } from "react";
import "@annotorious/react/annotorious-react.css";
import { useEditorStore } from "../hooks/useEditorStore";
import { EditorToolbar } from "./EditorToolbar";
import { AnnotationLabels } from "./Labels";
import { cn } from "@/lib/utils";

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
        <SyncActiveImage
          dataset={dataset}
          imageId={image.id}
          imageUrl={imageUrl}
        />
        <div className="flex w-full flex-col items-start">
          <EditorToolbar />
          <div className="relative h-[calc(100vh-9rem)] min-h-64 w-full overflow-hidden">
            <OpenSeadragonViewer
              className={cn("h-full w-full", {
                "cursor-grab": !drawingEnabled,
                "cursor-crosshair": drawingEnabled,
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

function SyncActiveImage({
  dataset,
  imageId,
  imageUrl,
}: {
  dataset: CocoDataset;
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
  const currentImageId = useRef<number | null>(null);
  const currentAnnotations = useRef(annotations);

  useEffect(() => {
    currentAnnotations.current = annotations;
  }, [annotations]);

  useEffect(() => {
    if (currentImageId.current !== null) {
      setImageAnnotations(currentImageId.current, annotations);
    }
  }, [annotations, setImageAnnotations]);

  useEffect(() => {
    if (!annotator || !viewer || currentImageId.current === imageId) {
      return;
    }

    const previousImageId = currentImageId.current;
    if (previousImageId !== null) {
      setImageAnnotations(previousImageId, currentAnnotations.current);
      viewer.open({ tileSource: { type: "image", url: imageUrl } });
    }

    currentImageId.current = imageId;
    const imageAnnotations =
      annotationsByImageId[imageId] ??
      cocoAnnotationsToImageAnnotations(
        dataset.annotations.filter(
          (annotation) => annotation.image_id === imageId,
        ),
        dataset.categories,
      );
    annotator.setAnnotations(imageAnnotations, true);
  }, [
    annotationsByImageId,
    annotator,
    dataset,
    imageId,
    imageUrl,
    setImageAnnotations,
    viewer,
  ]);

  return null;
}

/*
Old SyncActiveImage implementation kept for comparison:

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
*/
