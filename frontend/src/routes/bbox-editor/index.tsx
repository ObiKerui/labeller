import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/bbox-editor/")({
  beforeLoad: () => {
    throw redirect({ to: "/datasets" });
  },
});
