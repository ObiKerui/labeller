import { EditorLayout } from "@/features/bboxEditor/components/EditorLayout";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/bbox-editor/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <EditorLayout />;
}
