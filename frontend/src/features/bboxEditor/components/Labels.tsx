import { useAnnotations, useViewer } from "@annotorious/react";
import { useEffect, useState } from "react";

import { useEditorStore, type LabelSize } from "../hooks/useEditorStore";
import { getAnnotationLabel } from "../lib/annotationUtils";

const LABEL_SIZE_CLASSES: Record<LabelSize, string> = {
  small: "px-2 py-0.5 text-xs",
  medium: "px-2 py-1 text-sm",
  large: "px-2.5 py-1 text-base",
};

interface AnnotationLabelPosition {
  id: string;
  label: string;
  x: number;
  y: number;
}

export function AnnotationLabels({ size }: { size: LabelSize }) {
  const annotations = useAnnotations();
  const viewer = useViewer();

  const categories = useEditorStore(
    (state) => state.draftDataset?.categories ?? [],
  );

  const [positions, setPositions] = useState<AnnotationLabelPosition[]>([]);

  useEffect(() => {
    if (!viewer) return;

    function updatePositions() {
      setPositions(
        annotations.map((annotation) => {
          const { id, target } = annotation;

          const { minX, minY } = target.selector.geometry.bounds;
          const viewportPoint = viewer.viewport.imageToViewportCoordinates(
            minX,
            minY,
          );
          const pixelPoint = viewer.viewport.pixelFromPoint(
            viewportPoint,
            true,
          );

          return {
            id,
            label: getAnnotationLabel(annotation, categories),
            x: pixelPoint.x,
            y: pixelPoint.y,
          };
        }),
      );
    }

    viewer.addHandler("animation", updatePositions);
    viewer.addHandler("animation-finish", updatePositions);
    viewer.addHandler("open", updatePositions);
    viewer.addHandler("resize", updatePositions);
    updatePositions();

    return () => {
      viewer.removeHandler("animation", updatePositions);
      viewer.removeHandler("animation-finish", updatePositions);
      viewer.removeHandler("open", updatePositions);
      viewer.removeHandler("resize", updatePositions);
    };
  }, [annotations, categories, viewer]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {positions.map(({ id, label, x, y }) => (
        <span
          key={id}
          className={`absolute -translate-y-full rounded-t bg-gray-400/75 leading-none font-medium text-white ${LABEL_SIZE_CLASSES[size]}`}
          style={{ left: x, top: y }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
