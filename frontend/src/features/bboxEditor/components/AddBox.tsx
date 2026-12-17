import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useAnnotationSelection } from "../hooks/useAnnotationSelection";

interface EditorModeButtonProps {
  drawingEnabled: boolean;
  onDrawingEnabledChange: (enabled: boolean) => void;
}

export function AddBoxButton({
  drawingEnabled,
  onDrawingEnabledChange,
}: EditorModeButtonProps) {
  const { clearSelection } = useAnnotationSelection();

  return (
    <Button
      type="button"
      variant={drawingEnabled ? "secondary" : "outline"}
      aria-pressed={drawingEnabled}
      onClick={() => {
        const nextDrawingEnabled = !drawingEnabled;
        if (nextDrawingEnabled) {
          clearSelection();
        }
        onDrawingEnabledChange(nextDrawingEnabled);
      }}
    >
      <Plus aria-hidden="true" />
      Draw boxes
    </Button>
  );
}
