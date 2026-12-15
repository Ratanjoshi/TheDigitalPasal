import type { Metadata } from "next";
import { ContactPage } from "@/components/pages/ContactPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send a locally saved demo enquiry to The Digital Pasal.",
};

export default function Page() {
  return <ContactPage />;
}
