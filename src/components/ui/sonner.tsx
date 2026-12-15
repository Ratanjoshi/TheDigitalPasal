"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      gap={10}
      visibleToasts={3}
      toastOptions={{ unstyled: true }}
    />
  );
}
