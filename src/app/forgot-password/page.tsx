import type { Metadata } from "next";
import { ForgotPasswordPage } from "@/components/pages/ForgotPasswordPage";

export const metadata: Metadata = {
  title: "Password Reset Demo",
  description: "Try the frontend password-reset instructions flow.",
};

export default function Page() {
  return <ForgotPasswordPage />;
}
