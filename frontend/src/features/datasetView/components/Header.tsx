import { Button } from "@/components/ui/button";
import type { CocoDataset } from "@/entities/datasets";
import { useSaveDataset } from "@/features/bboxEditor/hooks/useSaveDataset";
import { DatabaseIcon } from "lucide-react";

interface HeaderProps {
  dataset: CocoDataset;
}

export function Header({ dataset }: HeaderProps) {
  const { saveDataset, saveAs, isSaving, isDraftDirty, error } =
    useSaveDataset();

  return (
    <header className="relative flex flex-col justify-start border-b p-3">
      <h1 className="flex items-center gap-2 text-lg font-semibold">
        <DatabaseIcon size={14} /> {dataset.info.name}
      </h1>
      <div className="flex">
        <span className="text-muted-foreground">
          {dataset.info.description}
        </span>
      </div>
      <div className="absolute top-2 right-4 flex items-center gap-2">
        <Button onClick={saveDataset} disabled={!isDraftDirty || isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </Button>

        <Button onClick={saveAs} disabled={isSaving} variant="outline">
          Save As
        </Button>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
    </header>
  );
}
