import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/bbox-editor")({
  component: RouteComponent,
});

function RouteComponent() {
  return <Outlet />;
}
