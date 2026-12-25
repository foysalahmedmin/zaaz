import VerifyEmailPage from "@/views/(auth)/VerifyEmailPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify your email",
  // The address holds a one-time token: do not send it to other sites
  referrer: "no-referrer",
};

type PageProps = { searchParams: Promise<{ token?: string }> };

export default async function Page({ searchParams }: PageProps) {
  return <VerifyEmailPage token={(await searchParams).token} />;
}
