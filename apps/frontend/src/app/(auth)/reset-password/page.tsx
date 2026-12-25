import ResetPasswordPage from "@/views/(auth)/ResetPasswordPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Set a new password",
  // The address holds a one-time token: do not send it to other sites
  referrer: "no-referrer",
};

type PageProps = { searchParams: Promise<{ token?: string }> };

export default async function Page({ searchParams }: PageProps) {
  return <ResetPasswordPage token={(await searchParams).token} />;
}
