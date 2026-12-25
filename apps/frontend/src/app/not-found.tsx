import PrimaryLayout from "@/app/(primary)/layout";
import NotFoundPage from "@/views/(partial)/NotFoundPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PrimaryLayout>
      <NotFoundPage />
    </PrimaryLayout>
  );
}
