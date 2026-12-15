"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div id="top" className="min-h-screen bg-background font-sans text-foreground antialiased">
      <Header />
      <main>
        <div key={pathname} className="motion-safe:animate-[page-enter_0.35s_ease-out]">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
