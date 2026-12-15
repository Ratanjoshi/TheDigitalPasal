import { useGetSettingQuery } from "@/redux/services/settings";
import { PRIMARY_COLOR } from "@/constants/projectConstants";

export function useBrandColor(): string {
  const { data: settings } = useGetSettingQuery("");

  if (typeof window !== "undefined") {
    const cssColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--primary-color")
      .trim();
    if (cssColor) return cssColor;
  }

  return settings?.data?.primaryColor || PRIMARY_COLOR;
}
