import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SlideInContainer } from "./SlideInContainer";

interface SlideInPanelProps {
  open: boolean;
  children: ReactNode;
  panel: ReactNode;
  side?: "left" | "right";
  className?: string;
  contentClassName?: string;
  panelClassName?: string;
}

export function SlideInPanel({
  open,
  children,
  panel,
  side = "right",
  className,
  contentClassName,
  panelClassName,
}: SlideInPanelProps) {
  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 rounded-sm border p-2",
        className,
      )}
    >
      <div
        className={cn(
          "relative h-full min-h-0 w-full min-w-0 overflow-hidden",
          contentClassName,
        )}
      >
        {children}

        <SlideInContainer open={open} side={side} className={panelClassName}>
          {panel}
        </SlideInContainer>
      </div>
    </div>
  );
}
