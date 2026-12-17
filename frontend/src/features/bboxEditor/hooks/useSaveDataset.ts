import { useRef, useState } from "react";

import { api } from "@/entities/datasets/api";
import { useEditorStore } from "./useEditorStore";

export function useSaveDataset() {
  const draftDataset = useEditorStore((state) => state.draftDataset);
  const draftDatasetId = useEditorStore((state) => state.draftDatasetId);
  const draftRevision = useEditorStore((state) => state.draftRevision);
  const isDraftDirty = useEditorStore((state) => state.isDraftDirty);
  const markDraftSaved = useEditorStore((state) => state.markDraftSaved);

  const savingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (saveAs = false) => {
    if (savingRef.current || !draftDataset) return;
    if (!saveAs && (!draftDatasetId || !isDraftDirty)) return;

    savingRef.current = true;
    setIsSaving(true);
    setError(null);

    const datasetToSave = structuredClone(draftDataset);
    const revisionToSave = draftRevision;

    try {
      const savedDataset = saveAs
        ? await api.createCocoDataset(datasetToSave)
        : await api.updateCocoDataset(draftDatasetId!, datasetToSave);

      markDraftSaved(savedDataset, revisionToSave);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save dataset.");
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  return {
    saveDataset: () => save(),
    saveAs: () => save(true),
    isSaving,
    isDraftDirty,
    error,
  };
}
