import type { CocoDataset } from "@/entities/datasets/types";
import { Header } from "./Header";
import { BboxSelection } from "./BboxSelection";
import { ImageSelection } from "./ImageSelection";

interface DatasetCanvasProps {
  dataset: CocoDataset;
}

export function DatasetCanvas({ dataset }: DatasetCanvasProps) {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <Header datasetName={dataset.info.name} />
      <div className="flex h-full min-h-0 min-w-0 gap-2 p-2">
        <div className="flex h-full min-h-0 w-1/4 min-w-0 gap-2 p-2">
          <BboxSelection />
        </div>
        <div className="border-muted flex h-full min-h-0 w-1/4 min-w-0 flex-1 gap-2 rounded-sm border p-2">
          <ImageSelection dataset={dataset} showPagination={true} />
        </div>
      </div>
    </div>
  );
}
