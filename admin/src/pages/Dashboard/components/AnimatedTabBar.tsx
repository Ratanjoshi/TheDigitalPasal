import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Tab = {
  label: string;
  shortLabel?: string;
  value: string;
};

type AnimatedTabBarProps = {
  tabs: readonly Tab[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export default function AnimatedTabBar({
  tabs,
  value,
  onChange,
  className,
}: AnimatedTabBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const [ready, setReady] = useState(false);

  const updateIndicator = useCallback(() => {
    const container = containerRef.current;
    const activeTab = tabRefs.current.get(value);
    if (!container || !activeTab) return;

    setIndicator({
      left: activeTab.offsetLeft,
      width: activeTab.offsetWidth,
    });
    setReady(true);
  }, [value]);

  useLayoutEffect(() => {
    updateIndicator();

    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(updateIndicator);
    observer.observe(container);
    tabRefs.current.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [updateIndicator, tabs]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const activeTab = tabRefs.current.get(value);
    if (!container || !activeTab) return;

    const tabCenter = activeTab.offsetLeft + activeTab.offsetWidth / 2;
    const targetScroll = tabCenter - container.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetScroll),
      behavior: "smooth",
    });
  }, [value]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex w-full gap-1 overflow-x-auto overscroll-x-contain rounded-xl bg-gray-100/90 p-1",
        "scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "snap-x snap-mandatory",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 rounded-lg bg-white shadow-sm",
          "motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{
          left: indicator.left,
          width: indicator.width,
        }}
      />

      {tabs.map((tab) => {
        const isActive = value === tab.value;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              if (el) tabRefs.current.set(tab.value, el);
              else tabRefs.current.delete(tab.value);
            }}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative z-10 shrink-0 snap-start rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap",
              "motion-safe:transition-colors motion-safe:duration-300",
              isActive
                ? "text-primaryColor"
                : "text-gray-600 hover:text-gray-900",
            )}
          >
            <span className="sm:hidden">{tab.shortLabel || tab.label}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
