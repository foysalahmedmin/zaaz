import PricingPage from "@/views/(client)/PricingPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pricing" };

export default function Page() {
  return <PricingPage />;
}
