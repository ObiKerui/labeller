import type { CocoDataset } from "@/entities/datasets";
import { DatabaseIcon } from "lucide-react";

interface HeaderProps {
  dataset: CocoDataset;
}

export function Header({ dataset }: HeaderProps) {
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
        <button
          type="button"
          className="rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
        >
          Action
        </button>
      </div>
    </header>
  );
}
