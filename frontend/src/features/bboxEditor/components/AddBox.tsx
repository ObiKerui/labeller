import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAnnotator } from "@annotorious/react";
import { Plus } from "lucide-react";

interface EditorModeButtonProps {
  drawingEnabled: boolean;
  onDrawingEnabledChange: (enabled: boolean) => void;
}

export function AddBoxButton({
  drawingEnabled,
  onDrawingEnabledChange,
}: EditorModeButtonProps) {
  const annotator = useAnnotator();

  return (
    <Button
      type="button"
      variant={drawingEnabled ? "secondary" : "outline"}
      aria-pressed={drawingEnabled}
      onClick={() => {
        const nextDrawingEnabled = !drawingEnabled;
        if (nextDrawingEnabled) {
          annotator.state.selection.clear();
        }
        onDrawingEnabledChange(nextDrawingEnabled);
      }}
    >
      <Plus aria-hidden="true" />
      Draw boxes
    </Button>
  );
}
