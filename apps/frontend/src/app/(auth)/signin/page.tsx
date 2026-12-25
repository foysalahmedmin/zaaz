import SigninForm from "@/components/(auth)/signin-page/SigninForm";
import { getServerUser } from "@/lib/server-cookies";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page() {
  const user = await getServerUser();
  if (user.token) redirect(user.info?.role === "user" ? "/profile" : "/admin");

  return <SigninForm />;
}
