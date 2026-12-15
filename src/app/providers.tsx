"use client";

import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { ShopProvider } from "@/context/ShopContext";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ShopProvider>
        {children}
        <Toaster
          position="bottom-center"
          duration={3500}
          closeButton
          toastOptions={{
            classNames: {
              toast: "!rounded-xl !shadow-lift",
              title: "!text-sm !font-extrabold",
              description: "!text-sm !text-white/90",
              success: "!bg-green-700 !text-white !border-green-800",
              error: "!bg-red-600 !text-white !border-red-700",
              info: "!bg-primary !text-primary-foreground !border-navy",
            },
          }}
        />
      </ShopProvider>
    </QueryClientProvider>
  );
}
