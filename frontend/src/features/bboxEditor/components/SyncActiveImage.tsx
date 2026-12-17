import type { CocoDataset } from "@/entities/datasets";
import { useActiveImage } from "../hooks/useActiveImage";
import { useAnnotationSync } from "../hooks/useAnnotationSync";

interface SyncActiveImageProps {
  dataset: CocoDataset;
  imageId: number;
  imageUrl: string;
}

export function SyncActiveImage({
  dataset,
  imageId,
  imageUrl,
}: SyncActiveImageProps) {
  const { saveAnnotations, setActiveImageId } = useAnnotationSync();

  useActiveImage({
    dataset,
    imageId,
    imageUrl,
    saveAnnotations,
    setActiveImageId,
  });

  return null;
}
