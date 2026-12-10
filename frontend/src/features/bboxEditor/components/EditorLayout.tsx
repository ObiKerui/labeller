import { DatasetCanvas } from "@/features/datasetView/components/DatasetCanvas";
import { Annotorious } from "@annotorious/react";
import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useCocoDataset, type CocoDataset } from "@/entities/datasets";
import {
  EditorStoreProvider,
  useEditorStore,
} from "../hooks/useEditorStore";
import { EditorCanvas } from "./EditorCanvas";

interface EditorLayoutProps {
  datasetId: string;
}

export function EditorLayout({ datasetId }: EditorLayoutProps) {
  const { data: dataset, isPending, error } = useCocoDataset(datasetId);

  if (isPending) {
    return (
      <div className="p-6 text-sm text-muted-foreground" role="status">
        Loading dataset...
      </div>
    );
  }

  if (error || !dataset) {
    return (
      <div className="space-y-3 p-6" role="alert">
        <p>
          Unable to load dataset{error ? `: ${error.message}` : "."}
        </p>
        <Link to="/datasets" className="text-sm underline">
          Back to datasets
        </Link>
      </div>
    );
  }

  return (
    <EditorStoreProvider key={datasetId}>
      <DatasetEditor datasetId={datasetId} dataset={dataset} />
    </EditorStoreProvider>
  );
}

function DatasetEditor({
  datasetId,
  dataset,
}: {
  datasetId: string;
  dataset: CocoDataset;
}) {
  const draftDataset = useEditorStore((state) => state.draftDataset);
  const initializeDraft = useEditorStore((state) => state.initializeDraft);
  const setSelectedImageId = useEditorStore(
    (state) => state.setSelectedImageId,
  );
  const initialImageId = dataset.images[0]?.id ?? null;

  useEffect(() => {
    initializeDraft(datasetId, dataset);
  }, [dataset, datasetId, initializeDraft]);

  useEffect(() => {
    setSelectedImageId(initialImageId);
  }, [initialImageId, setSelectedImageId]);

  const editorDataset = draftDataset ?? dataset;

  return (
    <Annotorious>
      <div className="grid h-full min-h-0 w-full grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="h-full min-h-0 min-w-0">
          <EditorCanvas dataset={editorDataset} />
        </div>
        <aside
          aria-label="Future content"
          className="h-full min-h-0 min-w-0 border-l"
        >
          <DatasetCanvas dataset={editorDataset} />
        </aside>
      </div>
    </Annotorious>
  );
}
