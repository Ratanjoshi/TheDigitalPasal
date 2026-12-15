import type { Metadata } from "next";
import { FaqPage } from "@/components/pages/FaqPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers about demo orders, NPR delivery charges, local storage and returns.",
};

export default function Page() {
  return <FaqPage />;
}
