import AuthWrapper from "@/components/wrappers/AuthWrapper";
import CheckoutPage from "@/views/(client)/CheckoutPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Checkout" };

export default function Page() {
  return (
    <AuthWrapper>
      <CheckoutPage />
    </AuthWrapper>
  );
}
