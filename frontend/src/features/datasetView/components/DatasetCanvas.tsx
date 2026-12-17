import { SlideInPanel } from "@/components/containers/SlideInPanel";
import type { CocoDataset } from "@/entities/datasets/types";
import { useAnnotationSelection } from "@/features/bboxEditor/hooks/useAnnotationSelection";
import { BboxSelection } from "./BboxSelection";
import { Header } from "./Header";
import { ImageSelection } from "./ImageSelection";
import { LabelsPanel } from "./LabelsPanel";

interface DatasetCanvasProps {
  dataset: CocoDataset;
}

export function DatasetCanvas({ dataset }: DatasetCanvasProps) {
  const { activeAnnotation } = useAnnotationSelection();

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <Header dataset={dataset} />
      <div className="flex h-full min-h-0 min-w-0 gap-2 p-2">
        <div className="flex h-full min-h-0 w-1/3 min-w-0 gap-2 p-2">
          <BboxSelection />
        </div>
        <SlideInPanel
          open={activeAnnotation !== null}
          side="right"
          panel={<LabelsPanel dataset={dataset} />}
        >
          <ImageSelection dataset={dataset} showPagination />
        </SlideInPanel>
      </div>
    </div>
  );
}
