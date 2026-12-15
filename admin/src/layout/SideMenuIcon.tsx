import type { ReactNode } from "react";
import { SIDE_MENU_COLLAPSED_ICON } from "./sideMenuConstants";

export default function SideMenuIcon({
  children,
  size = "md",
}: {
  children: ReactNode;
  size?: "sm" | "md";
}) {
  const sizeClass =
    size === "sm" ? "[&_svg]:size-[19px]" : SIDE_MENU_COLLAPSED_ICON;

  return (
    <div className={`flex shrink-0 items-center justify-center ${sizeClass}`}>
      {children}
    </div>
  );
}
