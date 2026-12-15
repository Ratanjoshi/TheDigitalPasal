import type { Metadata } from "next";
import { RegisterPage } from "@/components/pages/RegisterPage";

export const metadata: Metadata = {
  title: "Create a Demo Account",
  description: "Register a local frontend demo profile for The Digital Pasal.",
};

export default function Page() {
  return <RegisterPage />;
}
