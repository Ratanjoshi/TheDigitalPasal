"use client";
import { Toaster as Sonner } from "sonner";

export function Toaster(props: React.ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      toastOptions={{
        classNames: {
          toast: "!bg-background !text-primary !border-primary/25 !rounded-xl !shadow-lift",
          title: "!font-bold",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground !rounded-lg !font-bold",
          icon: "!text-primary",
          closeButton: "!bg-background !text-primary !border-primary/25",
          error: "!border-destructive/40 [&_[data-icon]]:!text-destructive",
        },
      }}
      {...props}
    />
  );
}
