import CheckoutCancelPage from "@/views/(client)/CheckoutCancelPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Payment cancelled" };

export default function Page() {
  return <CheckoutCancelPage />;
}
