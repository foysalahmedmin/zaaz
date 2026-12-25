import { fetchForPage } from "@/lib/server-api";
import type { TFeaturesResponse } from "@/types/feature.type";
import type { TPackagesResponse } from "@/types/package.type";
import HomePage from "@/views/(client)/HomePage";

export default async function Page() {
  const [tools, packages] = await Promise.all([
    fetchForPage<TFeaturesResponse>("features/public?sort=sequence&limit=6"),
    fetchForPage<TPackagesResponse>("packages/public?sort=sequence"),
  ]);

  return <HomePage tools={tools} packages={packages} />;
}
