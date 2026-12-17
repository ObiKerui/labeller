import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useAnnotationActions } from "../hooks/useAnnotationActions";
import { useAnnotationSelection } from "../hooks/useAnnotationSelection";

export function DeleteSelectedAnnotationsButton() {
  const { selectedAnnotations } = useAnnotationSelection();
  const { deleteSelectedAnnotations } = useAnnotationActions();

  return (
    <Button
      type="button"
      variant="destructive"
      onClick={deleteSelectedAnnotations}
      disabled={selectedAnnotations.length === 0}
    >
      <Trash2 aria-hidden="true" />
      Delete selected
    </Button>
  );
}
