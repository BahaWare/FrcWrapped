import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: "https://thecrown9077.com/rewind/sitemap.xml",
    host: "https://thecrown9077.com",
  };
}
