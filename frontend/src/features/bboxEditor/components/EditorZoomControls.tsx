import { Button } from "@/components/ui/button";
import { useViewer } from "@annotorious/react";
import { Home, ZoomIn, ZoomOut } from "lucide-react";

export function ZoomControls() {
  const viewer = useViewer();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Zoom in"
        title="Zoom in"
        disabled={!viewer}
        onClick={() => viewer?.viewport.zoomBy(1.5)}
      >
        <ZoomIn aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Zoom out"
        title="Zoom out"
        disabled={!viewer}
        onClick={() => viewer?.viewport.zoomBy(1 / 1.5)}
      >
        <ZoomOut aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Reset zoom"
        title="Reset zoom"
        disabled={!viewer}
        onClick={() => viewer?.viewport.goHome()}
      >
        <Home aria-hidden="true" />
      </Button>
    </>
  );
}
