import SignupForm from "@/components/(auth)/signup-page/SignupForm";
import { getServerUser } from "@/lib/server-cookies";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Create account" };

export default async function Page() {
  const user = await getServerUser();
  if (user.token) redirect(user.info?.role === "user" ? "/profile" : "/admin");

  return <SignupForm />;
}
