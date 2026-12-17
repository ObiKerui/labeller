import { useEffect, useRef } from "react";
import { useAnnotator, useViewer } from "@annotorious/react";

import type { CocoDataset } from "@/entities/datasets/types";

import { cocoAnnotationsToImageAnnotations } from "../lib/annotationMapper";

interface UseActiveImageProps {
  dataset: CocoDataset;
  imageId: number;
  imageUrl: string;
  saveAnnotations: (imageId: number) => void;
  setActiveImageId: (imageId: number) => void;
}

export function useActiveImage({
  dataset,
  imageId,
  imageUrl,
  saveAnnotations,
  setActiveImageId,
}: UseActiveImageProps) {
  const annotator = useAnnotator();
  const viewer = useViewer();

  // Track the image currently represented by Annotorious.
  const activeImageIdRef = useRef<number | null>(null);

  // Keep the latest dataset without triggering an image reload
  // whenever the draft annotations change.
  const datasetRef = useRef(dataset);

  useEffect(() => {
    datasetRef.current = dataset;
  }, [dataset]);

  useEffect(() => {
    if (!annotator || !viewer) return;

    const previousImageId = activeImageIdRef.current;

    // 1. Save the annotations belonging to the outgoing image.
    if (previousImageId !== null) {
      saveAnnotations(previousImageId);
    }

    // 2. Tell the sync hook which image is becoming active.
    setActiveImageId(imageId);

    // 3. Find the incoming image's COCO annotations.
    const imageAnnotations = datasetRef.current.annotations.filter(
      (annotation) => annotation.image_id === imageId,
    );

    // 4. Convert COCO annotations into Annotorious format.
    const annotations = cocoAnnotationsToImageAnnotations(
      imageAnnotations,
      datasetRef.current.categories,
    );

    // 5. Switch the viewer and load the incoming annotations.
    viewer.open({
      tileSource: { type: "image", url: imageUrl },
    });

    annotator.setAnnotations(annotations);

    // 6. Record which image Annotorious now represents.
    activeImageIdRef.current = imageId;
  }, [annotator, viewer, imageId, imageUrl, saveAnnotations, setActiveImageId]);
}
