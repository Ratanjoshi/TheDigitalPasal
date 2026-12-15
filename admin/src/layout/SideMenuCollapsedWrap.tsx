import type { ReactNode } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import SideMenuIcon from "./SideMenuIcon";
import type { SideListMenuType } from "./sideMenuList";
import { SIDE_MENU_COLLAPSED_BTN, isMenuPathActive } from "./sideMenuConstants";

type SideMenuCollapsedWrapProps = {
  label: string;
  sideMenuOpen: boolean;
  children: ReactNode;
  subItems?: SideListMenuType[];
  onNavigate: (name: string, path?: string) => void;
  translate: (key: string) => string;
};

type FlyoutPosition = {
  top: number;
  left: number;
};

function useFlyoutPosition(
  anchorRef: React.RefObject<HTMLElement | null>,
  flyoutRef: React.RefObject<HTMLElement | null>,
  isOpen: boolean,
) {
  const [position, setPosition] = useState<FlyoutPosition>({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const gap = 6;
    const padding = 8;
    const left = rect.right + gap;
    const flyoutHeight = flyoutRef.current?.offsetHeight ?? 0;

    let top = rect.top;

    if (flyoutHeight > 0) {
      const spaceBelow = window.innerHeight - padding - rect.top;

      if (flyoutHeight > spaceBelow) {
        // Near the bottom: grow upward from the anchor
        top = rect.bottom - flyoutHeight;
      }

      const maxTop = window.innerHeight - padding - flyoutHeight;
      top = Math.min(top, maxTop);
    }

    top = Math.max(padding, top);

    setPosition({ top, left });
  }, [anchorRef, flyoutRef]);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const raf = requestAnimationFrame(updatePosition);

    const flyout = flyoutRef.current;
    const resizeObserver =
      flyout && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updatePosition)
        : null;
    resizeObserver?.observe(flyout);

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, updatePosition, flyoutRef]);

  return position;
}

export default function SideMenuCollapsedWrap({
  label,
  sideMenuOpen,
  children,
  subItems,
  onNavigate,
  translate,
}: SideMenuCollapsedWrapProps) {
  const location = useLocation();
  const anchorRef = useRef<HTMLDivElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flyoutId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = Boolean(subItems?.length);
  const position = useFlyoutPosition(anchorRef, flyoutRef, isOpen);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openFlyout = () => {
    clearCloseTimer();
    setIsOpen(true);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setIsOpen(false), 120);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        anchorRef.current?.contains(target) ||
        flyoutRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => () => clearCloseTimer(), []);

  if (sideMenuOpen) {
    return <>{children}</>;
  }

  const handleAnchorClick = (event: React.MouseEvent) => {
    if (!hasChildren) return;
    event.preventDefault();
    event.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  const flyoutContent = isOpen ? (
    <div
      ref={flyoutRef}
      id={flyoutId}
      role={hasChildren ? "menu" : "tooltip"}
      aria-label={label}
      className="fixed z-[200]"
      style={{ top: position.top, left: position.left }}
      onMouseEnter={openFlyout}
      onMouseLeave={scheduleClose}
    >
      {!hasChildren ? (
        <div className="side-menu-tooltip relative whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-medium text-white shadow-[0_8px_24px_rgba(15,23,42,0.28)]">
          {label}
          <span
            className="absolute right-full top-1/2 mr-[-1px] -translate-y-1/2 border-[5px] border-transparent border-r-[#0F172A]"
            aria-hidden
          />
        </div>
      ) : (
        <div className="side-menu-flyout-panel w-[min(13.5rem,calc(100vw-5.5rem-1rem))] max-h-[min(70vh,calc(100vh-1rem))] overflow-y-auto overflow-x-hidden rounded-xl border border-gray-200/80 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.14)]">
          <div className="sticky top-0 z-[1] border-b border-gray-100 bg-gradient-to-r from-[#F8FAFC] to-white px-3.5 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
              {label}
            </p>
          </div>

          <div className="space-y-0.5 p-1.5">
            {subItems?.map((item, index) => {
              const isActive =
                item.path && isMenuPathActive(item.path, location.pathname);

              return (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsOpen(false);
                    onNavigate(item.name, item.path);
                  }}
                  style={{ animationDelay: `${60 + index * 45}ms` }}
                  className={`side-menu-flyout-item group/item flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-150 ${
                    isActive
                      ? "bg-primaryColor text-white shadow-sm"
                      : "text-gray-700 hover:bg-[#EEF2FF] hover:text-primaryColor"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors ${
                      isActive
                        ? "bg-white/15"
                        : "bg-gray-50 group-hover/item:bg-white"
                    }`}
                  >
                    <SideMenuIcon>{item.icon}</SideMenuIcon>
                  </span>
                  <span className="flex-1 truncate font-medium">
                    {translate(item.label || item.name)}
                  </span>
                  <ChevronRight
                    className={`h-3.5 w-3.5 shrink-0 transition-all duration-150 ${
                      isActive
                        ? "opacity-80"
                        : "opacity-0 -translate-x-1 group-hover/item:opacity-50 group-hover/item:translate-x-0"
                    }`}
                    strokeWidth={2.5}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      <div
        ref={anchorRef}
        className={`relative ${SIDE_MENU_COLLAPSED_BTN}`}
        onMouseEnter={openFlyout}
        onMouseLeave={scheduleClose}
        onClick={handleAnchorClick}
        aria-haspopup={hasChildren ? "menu" : undefined}
        aria-expanded={hasChildren ? isOpen : undefined}
        aria-controls={hasChildren && isOpen ? flyoutId : undefined}
      >
        {children}
      </div>

      {typeof document !== "undefined" && flyoutContent
        ? createPortal(flyoutContent, document.body)
        : null}
    </>
  );
}
