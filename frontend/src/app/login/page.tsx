import type { Metadata } from "next";
import { LoginPage } from "@/components/pages/LoginPage";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to the locally stored Digital Pasal demo account.",
};

export default function Page() {
  return <LoginPage />;
}
