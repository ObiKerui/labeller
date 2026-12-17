// import { Button } from "@/components/ui/button";
// import { useAnnotationSelection } from "@/features/bboxEditor/hooks/useAnnotationSelection";
// import { useEditorStore } from "@/features/bboxEditor/hooks/useEditorStore";
// import type { EditorAnnotation } from "@/features/bboxEditor/lib/annotationMapper";
// import { getAnnotationLabel } from "@/features/bboxEditor/lib/annotationUtils";
// import { IdCardLanyardIcon } from "lucide-react";

// interface BBoxAnnotationProps {
//   annotation: EditorAnnotation;
// }

// export function BBoxAnnotation({ annotation }: BBoxAnnotationProps) {
//   const { selectAnnotation, isSelected } = useAnnotationSelection();
//   const categories = useEditorStore(
//     (state) => state.draftDataset?.categories ?? [],
//   );

//   const label = getAnnotationLabel(annotation, categories);
//   const cocoId = annotation.properties?.cocoId;
//   const selected = isSelected(annotation.id);

//   return (
//     <article
//       aria-current={selected ? "true" : undefined}
//       className={`rounded-md border p-3 transition-colors ${
//         selected
//           ? "border-primary bg-primary/10 ring-primary ring-1"
//           : "bg-card hover:bg-muted/50"
//       }`}
//     >
//       <Button
//         variant="outline"
//         className="flex gap-2 truncate text-sm font-medium hover:cursor-pointer"
//         onClick={() => selectAnnotation(annotation.id)}
//       >
//         <span className="flex items-center gap-2">
//           <IdCardLanyardIcon size={14} />
//           {cocoId !== undefined ? `${cocoId}` : ""}
//         </span>
//         {label}
//       </Button>
//     </article>
//   );
// }

import { Button } from "@/components/ui/button";
import { useAnnotationSelection } from "@/features/bboxEditor/hooks/useAnnotationSelection";
import { useEditorStore } from "@/features/bboxEditor/hooks/useEditorStore";
import type { EditorAnnotation } from "@/features/bboxEditor/lib/annotationMapper";
import { getAnnotationLabel } from "@/features/bboxEditor/lib/annotationUtils";
import { cn } from "@/lib/utils";
import { HashIcon, IdCardLanyardIcon } from "lucide-react";

interface BBoxAnnotationProps {
  annotation: EditorAnnotation;
}

export function BBoxAnnotation({ annotation }: BBoxAnnotationProps) {
  const { selectAnnotation, isSelected } = useAnnotationSelection();

  const categories = useEditorStore(
    (state) => state.draftDataset?.categories ?? [],
  );

  const label = getAnnotationLabel(annotation, categories);
  const cocoId = annotation.properties?.cocoId;
  const selected = isSelected(annotation.id);

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={() => selectAnnotation(annotation.id)}
      className={cn(
        "flex h-auto w-full justify-start gap-3 p-3 text-left text-sm transition-colors hover:cursor-pointer",
        selected
          ? "border-primary bg-primary/10 ring-primary ring-1"
          : "bg-card hover:bg-muted/50",
      )}
    >
      <span className="flex shrink-0 items-center gap-2">
        <HashIcon size={14} />
        {cocoId !== undefined ? cocoId : "—"}
      </span>

      <span className="truncate font-medium">{label}</span>
    </Button>
  );
}
