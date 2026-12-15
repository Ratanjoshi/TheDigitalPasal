import type { ReactNode } from "react";
import { SIDE_MENU_COLLAPSED_BTN } from "./sideMenuConstants";

type SideMenuItemShellProps = {
  sideMenuOpen: boolean;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
};

export function getSideMenuItemClasses(
  sideMenuOpen: boolean,
  active = false,
) {
  if (sideMenuOpen) {
    return [
      "group flex w-full items-center justify-between rounded-xl px-3.5 py-3 cursor-pointer",
      "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
      active
        ? "bg-primaryColor text-white shadow-[0_8px_20px_-8px_rgba(15,23,42,0.45)]"
        : "text-slate-700 hover:bg-primaryColor hover:text-white hover:shadow-[0_8px_18px_-10px_rgba(15,23,42,0.35)] hover:translate-x-0.5",
    ].join(" ");
  }

  return [
    "group flex items-center justify-center cursor-pointer",
    "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    SIDE_MENU_COLLAPSED_BTN,
    active
      ? "bg-primaryColor text-white shadow-md scale-[1.02]"
      : "bg-[#F1F5F9] text-slate-600 hover:bg-primaryColor hover:text-white hover:shadow-md hover:scale-[1.03]",
  ].join(" ");
}

export default function SideMenuItemShell({
  sideMenuOpen,
  active = false,
  onClick,
  children,
  className = "",
}: SideMenuItemShellProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`${getSideMenuItemClasses(sideMenuOpen, active)} ${className}`}
    >
      {sideMenuOpen ? (
        children
      ) : (
        <div className="flex items-center justify-center">{children}</div>
      )}
    </div>
  );
}
