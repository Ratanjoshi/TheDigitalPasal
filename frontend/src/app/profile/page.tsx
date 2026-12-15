import type { Metadata } from "next";
import { ProfilePage } from "@/components/pages/ProfilePage";

export const metadata: Metadata = {
  title: "My Demo Account",
  description: "Edit your local profile and review mock order history.",
};

const tabIds = ["personal", "orders", "settings", "password"] as const;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { tab } = await searchParams;
  const value = Array.isArray(tab) ? tab[0] : tab;
  const active = tabIds.find((id) => id === value) ?? "personal";
  return <ProfilePage tab={active} />;
}
