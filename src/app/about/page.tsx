import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/AboutPage";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about The Digital Pasal's considered approach to online shopping in Nepal.",
};

export default function Page() {
  return <AboutPage />;
}
