import type { ProductHotspot } from "@/lib/products/experience";
export type BannerModel = {
  src: string;
  poster: string;
  views: Record<string, string>;
  name: string;
  category: string;
  kind: string;
  features: { title: string; description: string }[];
  finishes: [string[], string[]];
  hotspots: ProductHotspot[];
};
