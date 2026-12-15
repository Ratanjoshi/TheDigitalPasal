import type { Metadata } from "next";
import { TermsPage } from "@/components/pages/TermsPage";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using The Digital Pasal frontend shopping demonstration.",
};

export default function Page() {
  return <TermsPage />;
}
