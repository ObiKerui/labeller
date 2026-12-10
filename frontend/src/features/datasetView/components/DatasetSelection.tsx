import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDatasetSummaries } from "@/entities/datasets";
import { Link } from "@tanstack/react-router";

export function DatasetSelection() {
  const { data: datasets } = useDatasetSummaries();

  if (datasets === undefined) {
    return null;
  }

  const items = datasets;

  return (
    <div className="h-full overflow-y-auto">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 space-y-3">
          <Link
            to="/"
            className="text-muted-foreground hover:text-foreground text-sm"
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
          {items.map(({ id, name, description, image_count }) => (
            <Link
              key={id}
              to="/bbox-editor/$datasetId"
              params={{ datasetId: id }}
              className="focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-3"
            >
              <Card className="hover:bg-muted/50 h-full transition-colors">
                <CardHeader>
                  <CardTitle>{name}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                  <p className="text-muted-foreground pt-2 text-xs">
                    {image_count} images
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
