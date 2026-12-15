import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";

type BarcodeProps = {
  value: string;
  /** Compact strip for tables / list cells */
  compact?: boolean;
  className?: string;
  showValue?: boolean;
};

/** Renders a CODE128 barcode; falls back to plain text if encoding fails. */
export default function Barcode({
  value,
  compact = false,
  className = "",
  showValue = true,
}: BarcodeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [failed, setFailed] = useState(false);
  const code = String(value || "").trim();

  useEffect(() => {
    setFailed(false);
    if (!svgRef.current || !code) return;
    try {
      JsBarcode(svgRef.current, code, {
        format: "CODE128",
        displayValue: showValue,
        fontSize: compact ? 10 : 14,
        height: compact ? 28 : 56,
        width: compact ? 1.2 : 1.6,
        margin: compact ? 4 : 8,
        background: "#ffffff",
        lineColor: "#111827",
        textMargin: 2,
      });
    } catch {
      svgRef.current.replaceChildren();
      setFailed(true);
    }
  }, [code, compact, showValue]);

  if (!code) {
    return <span className="text-gray-400">—</span>;
  }

  if (failed) {
    return (
      <span className={`font-mono text-xs text-gray-700 ${className}`}>
        {code}
      </span>
    );
  }

  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded border border-gray-200 bg-white ${
        compact ? "px-1 py-0.5" : "px-3 py-2"
      } ${className}`}
    >
      <svg ref={svgRef} className="max-w-full" />
    </div>
  );
}
