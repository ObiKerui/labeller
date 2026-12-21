import { apiClient } from "@/lib/apiClient";
import { createRestResource } from "@/lib/createRestResource";
import type { CocoDataset, CocoImage, Dataset, DatasetSummary } from "./types";

export const api = {
  ...createRestResource<Dataset>("datasets"),

  getCocoDataset: (datasetId: string) =>
    apiClient
      .get<CocoDataset>(`/datasets/${encodeURIComponent(datasetId)}`)
      .then((r) => r.data),

  createCocoDataset: (dataset: CocoDataset) =>
    apiClient.post<CocoDataset>("/datasets", dataset).then((r) => r.data),

  updateCocoDataset: (datasetId: string, dataset: CocoDataset) =>
    apiClient
      .put<CocoDataset>(`/datasets/${encodeURIComponent(datasetId)}`, dataset)
      .then((r) => r.data),

  listDatasetSummaries: () =>
    apiClient.get<DatasetSummary[]>("/datasets").then((r) => r.data),
};

export function getDatasetImageUrl(
  image: CocoImage,
  size: "full" | "thumbnail" = "thumbnail",
): string {
  const filename = image.file_name.split(/[\\/]/).pop();
  if (!filename) {
    throw new Error("Dataset image file_name must include a filename");
  }

  return apiClient.getUri({
    url: `/images/${encodeURIComponent(filename)}`,
    params: { size },
  });
}

export async function getDatasetImageBlob(image: CocoImage): Promise<Blob> {
  const response = await fetch(getDatasetImageUrl(image, "full"), {
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(`Unable to load image (HTTP ${response.status})`);
  }
  return response.blob();
}
