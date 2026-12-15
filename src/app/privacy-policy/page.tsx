import type { Metadata } from "next";
import { PrivacyPage } from "@/components/pages/PrivacyPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How this frontend demonstration handles browser-stored shopping data.",
};

export default function Page() {
  return <PrivacyPage />;
}
