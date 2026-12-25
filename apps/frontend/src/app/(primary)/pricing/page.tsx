import { fetchForPage } from "@/lib/server-api";
import type { TPackagesResponse } from "@/types/package.type";
import PricingPage from "@/views/(client)/PricingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Packages and prices in dollars and taka. One payment, no automatic renewal.",
};

export default async function Page() {
  const packages = await fetchForPage<TPackagesResponse>(
    "packages/public?sort=sequence",
  );

  return <PricingPage packages={packages} />;
}
