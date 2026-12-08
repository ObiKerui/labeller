import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/datasets/")({
  component: DatasetChooserPage,
});

const datasets = [
  {
    name: "Ships",
    description: "Sample aerial imagery dataset",
    itemCount: "1 image",
  },
  {
    name: "Aerial imagery",
    description: "Aerial images ready for annotation",
    itemCount: "12 images",
  },
  {
    name: "Road scenes",
    description: "Street-level scenes for object detection",
    itemCount: "24 images",
  },
];

function DatasetChooserPage() {
  return (
    <div className="h-full overflow-y-auto">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 space-y-3">
          <Link
            to="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Home
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight">
            Choose a dataset
          </h1>
          <p className="text-muted-foreground">
            Select a dataset to open it in the box editor.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {datasets.map(({ name, description, itemCount }) => (
            <Link
              key={name}
              to="/bbox-editor"
              className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full transition-colors hover:bg-muted/50">
                <CardHeader>
                  <CardTitle>{name}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                  <p className="pt-2 text-xs text-muted-foreground">
                    {itemCount}
                  </p>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
