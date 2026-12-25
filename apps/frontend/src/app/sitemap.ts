import { URLS } from "@/config";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/pricing", "/contact"].map((path) => ({
    url: `${URLS.app}${path}`,
  }));
}
