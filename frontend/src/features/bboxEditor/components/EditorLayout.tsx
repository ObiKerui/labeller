import { DatasetCanvas } from "@/features/datasetView/components/DatasetCanvas";
import { Annotorious } from "@annotorious/react";
import { EditorStoreProvider } from "../hooks/useEditorStore";
import { EditorCanvas } from "./EditorCanvas";

export function EditorLayout() {
  return (
    <EditorStoreProvider>
      <Annotorious>
        <div className="grid h-full min-h-0 w-full grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="h-full min-h-0 min-w-0">
            <EditorCanvas />
          </div>
          <aside
            aria-label="Future content"
            className="h-full min-h-0 min-w-0 border-l"
          >
            <DatasetCanvas />
          </aside>
        </div>
      </Annotorious>
    </EditorStoreProvider>
  );
}
