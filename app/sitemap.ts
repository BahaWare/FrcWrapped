import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://thecrown9077.com/rewind", lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
