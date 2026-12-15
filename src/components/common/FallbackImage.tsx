"use client";

import { useLayoutEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";

/**
 * An <img> that falls back to a neutral branded tile when the photo cannot be
 * loaded (offline, blocked, or a missing file), so layouts never show a broken icon.
 */
export function FallbackImage({
  className = "",
  alt = "",
  src,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Reset when the source changes, then check whether an image that failed before
  // hydration (server-rendered) is already broken. Both run in one layout effect so
  // the reset cannot overwrite the failure.
  useLayoutEffect(() => {
    setFailed(false);
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0 && src) setFailed(true);
  }, [src]);

  if (failed || !src) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={`flex items-center justify-center bg-surface text-primary/30 ${className}`}
      >
        <ImageOff className="h-1/4 w-1/4 max-h-10 max-w-10" strokeWidth={1.5} />
      </span>
    );
  }

  return (
    <img
      {...props}
      ref={ref}
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
