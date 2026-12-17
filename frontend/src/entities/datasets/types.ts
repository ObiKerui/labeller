export interface Dataset {
  id: string;
}

export interface DatasetSummary {
  id: string;
  name: string;
  description: string;
  image_count: number;
}

export interface CocoDataset {
  id: string;
  info: CocoDatasetInfo;
  licenses: CocoLicense[];
  images: CocoImage[];
  annotations: CocoAnnotation[];
  categories: CocoCategory[];
}

export interface CocoDatasetInfo {
  name: string;
  description: string;
  version: string;
  year?: number;
  contributor?: string;
  date_created?: string;
}

export interface CocoLicense {
  id: number;
  name: string;
  url: string;
}

export interface CocoImage {
  id: number;
  file_name: string;
  width: number;
  height: number;
  license?: number;
  flickr_url?: string;
  coco_url?: string;
  date_captured?: string;
}

export interface CocoAnnotation {
  id: number;
  image_id: number;
  category_id: number;
  segmentation: CocoSegmentation;
  area: number;
  bbox: [number, number, number, number];
  iscrowd: number;
}

export type CocoSegmentation =
  | number[][]
  | {
      size: [number, number];
      counts: number[] | string;
    };

export interface CocoCategory {
  id: number;
  name: string;
  supercategory: string;
}

export interface ListFilters {
  user_id?: string;
}
