import AuthWrapper from "@/components/wrappers/AuthWrapper";
import CheckoutSuccessPage from "@/views/(client)/CheckoutSuccessPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Payment" };

export default function Page() {
  return (
    <AuthWrapper>
      <CheckoutSuccessPage />
    </AuthWrapper>
  );
}
