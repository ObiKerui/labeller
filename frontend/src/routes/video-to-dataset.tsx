import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/video-to-dataset")({
  component: VideoToDatasetPage,
});

function VideoToDatasetPage() {
  return (
    <main className="mx-auto flex h-full max-w-3xl flex-col justify-center px-6">
      <Link
        to="/"
        className="mb-6 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Home
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">
        Video to dataset
      </h1>
      <p className="mt-3 text-muted-foreground">
        Video dataset creation is coming soon.
      </p>
    </main>
  );
}
