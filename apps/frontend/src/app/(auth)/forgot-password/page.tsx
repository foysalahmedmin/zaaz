import ForgotPasswordPage from "@/views/(auth)/ForgotPasswordPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Forgot password" };

export default function Page() {
  return <ForgotPasswordPage />;
}
