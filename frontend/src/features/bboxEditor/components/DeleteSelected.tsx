import { Button } from "@/components/ui/button";
import { useAnnotationStore, useSelection } from "@annotorious/react";
import { Trash2 } from "lucide-react";

export function DeleteSelectedAnnotationsButton() {
  const { selected } = useSelection();
  const annotationStore = useAnnotationStore();

  function deleteSelectedAnnotations() {
    selected.forEach(({ annotation }) => {
      annotationStore?.deleteAnnotation(annotation.id);
    });
  }

  return (
    <Button
      type="button"
      variant="destructive"
      onClick={deleteSelectedAnnotations}
      disabled={selected.length === 0 || !annotationStore}
    >
      <Trash2 aria-hidden="true" />
      Delete selected
    </Button>
  );
}
