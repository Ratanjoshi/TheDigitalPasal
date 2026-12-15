import type { Metadata } from "next";
import { TrackOrderPage as TrackOrderPage } from "@/components/pages/TrackOrderPage";

export const metadata: Metadata = {
  title: "Track a Mock Order",
  description: "Track locally saved demo orders with an order number and phone number.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { order } = await searchParams;
  return <TrackOrderPage initialOrder={typeof order === "string" ? order : undefined} />;
}
