import { useEffect, useRef } from "react";

type Options = {
  enabled?: boolean;
  /** Min length to treat as a scanner burst (USB wedges are fast). */
  minLength?: number;
  /** Max gap between keystrokes for a wedge scan (ms). */
  maxGapMs?: number;
  onScan: (code: string) => void;
};

/**
 * Captures USB/keyboard-wedge barcode scans globally.
 * Scanners type characters quickly and end with Enter.
 */
export default function useBarcodeScanner({
  enabled = true,
  minLength = 3,
  maxGapMs = 80,
  onScan,
}: Options) {
  const bufferRef = useRef("");
  const lastKeyAtRef = useRef(0);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  useEffect(() => {
    if (!enabled) return;

    const reset = () => {
      bufferRef.current = "";
      lastKeyAtRef.current = 0;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTypingField =
        tag === "textarea" ||
        (tag === "input" &&
          (target as HTMLInputElement).type !== "checkbox" &&
          (target as HTMLInputElement).type !== "radio" &&
          (target as HTMLInputElement).type !== "button" &&
          !(target as HTMLInputElement).dataset?.barcodeCapture);
      const isEditable = target?.isContentEditable;

      // Allow capture input, block normal form typing
      if ((isTypingField || isEditable) && !target?.dataset?.barcodeCapture) {
        return;
      }

      const now = Date.now();
      if (lastKeyAtRef.current && now - lastKeyAtRef.current > maxGapMs) {
        bufferRef.current = "";
      }
      lastKeyAtRef.current = now;

      if (event.key === "Enter") {
        const code = bufferRef.current.trim();
        reset();
        if (code.length >= minLength) {
          event.preventDefault();
          onScanRef.current(code);
        }
        return;
      }

      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        bufferRef.current += event.key;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, minLength, maxGapMs]);
}
