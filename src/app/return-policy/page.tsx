import type { Metadata } from "next";
import { ReturnPage } from "@/components/pages/ReturnPage";

export const metadata: Metadata = {
  title: "Returns and Refunds",
  description: "Sample seven-day return conditions for the frontend shopping demonstration.",
};

export default function Page() {
  return <ReturnPage />;
}
