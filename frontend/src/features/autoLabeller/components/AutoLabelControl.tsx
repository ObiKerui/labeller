import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/features/bboxEditor/hooks/useEditorStore";
import { ScanSearchIcon } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { useDetectorDetectObjects } from "@/entities/detectors";
import { getDatasetImageBlob } from "@/entities/datasets/api";
import type { CocoDataset, CocoImage } from "@/entities/datasets/types";
import { useMutation } from "@tanstack/react-query";

function BoxThresholdControl({
  threshold,
  setThreshold,
}: {
  threshold: number[];
  setThreshold: (value: number[]) => void;
}) {
  return (
    <div className="flex w-full items-center">
      <div className="min-w-0 flex-1">
        <Slider
          min={0}
          max={1}
          step={0.01}
          value={threshold}
          onValueChange={setThreshold}
        />
      </div>

      <span className="w-10 shrink-0 text-right text-sm tabular-nums">
        {threshold[0].toFixed(2)}
      </span>
    </div>
  );
}

export function AutoLabelControl({ dataset }: { dataset: CocoDataset }) {
  const drawingEnabled = useEditorStore((state) => state.drawingEnabled);
  const [threshold, setThreshold] = useState([0.1]);

  const selectedImageId = useEditorStore((state) => state.selectedImageId);
  const image =
    dataset.images.find(({ id }) => id === selectedImageId) ??
    dataset.images[0];

  const detector = useDetectorDetectObjects();
  const detection = useMutation({
    mutationFn: async ({
      image,
      threshold,
    }: {
      image: CocoImage;
      threshold: number;
    }) => {
      const imageBlob = await getDatasetImageBlob(image);
      return detector.mutateAsync({
        image: imageBlob,
        labels: ["ship"],
        threshold,
      });
    },
  });

  console.log("detection: ", detection);

  return (
    <div className="min-w-[min(100%,16rem)] flex-1">
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant={drawingEnabled ? "secondary" : "outline"}
          aria-pressed={drawingEnabled}
          disabled={!image || detection.isPending}
          onClick={() => {
            if (image) {
              detection.mutate({ image, threshold: threshold[0] });
            }
          }}
        >
          <ScanSearchIcon /> Auto Label
        </Button>
        <div className="min-w-0 flex-1">
          <BoxThresholdControl
            threshold={threshold}
            setThreshold={setThreshold}
          />
        </div>
      </div>
      {detection.isPending && (
        <p role="status" className="text-muted-foreground text-sm">
          Detecting objects...
        </p>
      )}
      {detection.variables?.image.id === image?.id && detection.isError && (
        <p role="alert" className="text-destructive text-sm">
          Unable to auto label image: {detection.error.message}
        </p>
      )}
      {detection.variables?.image.id === image?.id && detection.isSuccess && (
        <p role="status" className="text-muted-foreground text-sm">
          Detected {detection.data.detections.length} objects.
        </p>
      )}
    </div>
  );
}
