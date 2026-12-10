import { EditorLayout } from "@/features/bboxEditor/components/EditorLayout";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/bbox-editor/$datasetId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { datasetId } = Route.useParams();
  return <EditorLayout datasetId={datasetId} />;
}
