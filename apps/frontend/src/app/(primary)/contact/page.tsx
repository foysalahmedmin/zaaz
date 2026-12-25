import ContactPage from "@/views/(client)/ContactPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about a payment, your credits or a tool? Write to us.",
};

export default function Page() {
  return <ContactPage />;
}
