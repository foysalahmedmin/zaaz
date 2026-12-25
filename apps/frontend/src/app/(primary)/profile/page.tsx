import AuthWrapper from "@/components/wrappers/AuthWrapper";
import ProfilePage from "@/views/(user)/ProfilePage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return (
    <AuthWrapper>
      <ProfilePage />
    </AuthWrapper>
  );
}
