import type { Metadata } from "next";
import { OrderSuccessPage } from "@/components/pages/OrderSuccessPage";

export const metadata: Metadata = {
  title: "Mock Order Placed",
  description: "Review your locally saved mock order and delivery estimate.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { order } = await searchParams;
  return <OrderSuccessPage orderId={typeof order === "string" ? order : undefined} />;
}
