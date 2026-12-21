export interface Detector {
  id: string;
}

export interface ListFilters {
  user_id?: string;
}

export interface DetectionRequest {
  image: Blob;
  labels: string[];
  threshold?: number;
}

export interface DetectionResponse {
  detections: {
    label: string;
    score: number;
    box: [number, number, number, number];
  }[];
}
