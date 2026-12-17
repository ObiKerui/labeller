import { cn } from "@/lib/utils";
import * as React from "react";

type SlideInSide = "left" | "right";

interface SlideInContainerProps {
  side?: SlideInSide;
  open: boolean;
  children: React.ReactNode;
  className?: string;
}

export function SlideInContainer({
  open,
  side = "right",
  children,
  className,
}: SlideInContainerProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        "transition-opacity duration-300",
        open ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className={cn(
          "bg-background pointer-events-auto absolute inset-y-0 w-full",
          "transition-transform duration-300 ease-in-out",
          side === "left" && "left-0",
          side === "right" && "right-0",
          open
            ? "translate-x-0"
            : side === "left"
              ? "-translate-x-full"
              : "translate-x-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
