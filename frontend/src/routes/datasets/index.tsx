import { DatasetSelection } from "@/features/datasetView/components/DatasetSelection";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/datasets/")({
  component: DatasetSelection,
});
