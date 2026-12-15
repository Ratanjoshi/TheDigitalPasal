import { useCallback, useRef, useState } from "react";

const DEFAULT_CLOSE_DELAY_MS = 150;

export function useHoverDropdown(
  openOnHover = false,
  closeDelayMs = DEFAULT_CLOSE_DELAY_MS,
) {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setIsOpen(true);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    if (!openOnHover) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setIsOpen(false), closeDelayMs);
  }, [clearCloseTimer, closeDelayMs, openOnHover]);

  const hoverHandlers = openOnHover
    ? { onMouseEnter: openMenu, onMouseLeave: scheduleClose }
    : {};

  return {
    isOpen,
    setIsOpen,
    hoverHandlers,
    openMenu,
    scheduleClose,
  };
}
