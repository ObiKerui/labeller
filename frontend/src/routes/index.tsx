import { Link, createFileRoute } from "@tanstack/react-router";
import { FolderOpen, ImagePlus, Video } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/")({ component: HomePage });

const actions = [
  {
    to: "/images-to-dataset",
    title: "Images to dataset",
    description: "Create a dataset from a collection of images.",
    icon: ImagePlus,
  },
  {
    to: "/video-to-dataset",
    title: "Video to dataset",
    description: "Create a dataset by extracting frames from video.",
    icon: Video,
  },
  {
    to: "/datasets",
    title: "Edit dataset",
    description: "Choose an existing dataset and annotate its images.",
    icon: FolderOpen,
  },
] as const;

function HomePage() {
  return (
    <div className="h-full overflow-y-auto">
      <main className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-6 py-12">
        <div className="mb-10 space-y-3">
          <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Dataset labeller
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            What would you like to do?
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Create a dataset from images or video, or continue editing an
            existing dataset.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {actions.map(({ to, title, description, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full min-h-48 transition-colors hover:bg-muted/50">
                <CardHeader>
                  <Icon className="mb-2 size-6 text-muted-foreground" />
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto text-sm font-medium">
                  Open <span aria-hidden="true">→</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
