import { useAnnotations, useViewer } from "@annotorious/react";
import { useEffect, useState } from "react";
import type { LabelSize } from "../hooks/useEditorStore";

const LABEL_SIZE_CLASSES: Record<LabelSize, string> = {
  small: "px-2 py-0.5 text-xs",
  medium: "px-2 py-1 text-sm",
  large: "px-2.5 py-1 text-base",
};

interface AnnotationLabelPosition {
  id: string;
  x: number;
  y: number;
}

export function AnnotationLabels({ size }: { size: LabelSize }) {
  const annotations = useAnnotations();
  const viewer = useViewer();
  const [positions, setPositions] = useState<AnnotationLabelPosition[]>([]);

  useEffect(() => {
    if (!viewer) return;

    function updatePositions() {
      setPositions(
        annotations.map(({ id, target }) => {
          const { minX, minY } = target.selector.geometry.bounds;
          const viewportPoint = viewer.viewport.imageToViewportCoordinates(
            minX,
            minY,
          );
          const pixelPoint = viewer.viewport.pixelFromPoint(
            viewportPoint,
            true,
          );

          return { id, x: pixelPoint.x, y: pixelPoint.y };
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
  }, [annotations, viewer]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {positions.map(({ id, x, y }) => (
        <span
          key={id}
          className={`absolute -translate-y-full rounded-t bg-gray-400/75 leading-none font-medium text-white ${LABEL_SIZE_CLASSES[size]}`}
          style={{ left: x, top: y }}
        >
          Box
        </span>
      ))}
    </div>
  );
}
