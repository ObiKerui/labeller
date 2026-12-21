import { createApiClient } from "@/lib/apiClient";
import { createRestResource } from "@/lib/createRestResource";
import type { DetectionRequest, DetectionResponse, Detector } from "./types";

const apiClient = createApiClient({
  baseURL: import.meta.env.VITE_API_DETECTOR_URL ?? "/api",
  withCredentials: true,
});

export const api = {
  ...createRestResource<Detector>("detectors", apiClient),
  detectObjects: ({ image, labels, threshold }: DetectionRequest) => {
    const form = new FormData();
    form.append("image", image);
    labels.forEach((label) => form.append("labels", label));

    if (threshold !== undefined) {
      form.append("threshold", String(threshold));
    }

    return apiClient
      .post<DetectionResponse>("/detect", form, { withCredentials: false })
      .then((response) => response.data);
  },

  listByUserId: (userId: string) =>
    apiClient.get<Detector[]>(`/users/${userId}/detectors`).then((r) => r.data),
};
