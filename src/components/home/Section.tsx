"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";

export function Section({
  id,
  title,
  action,
  children,
}: {
  id?: string;
  title: string;
  action?: boolean | "deals";
  children: ReactNode;
}) {
  return (
    <section id={id} className="section-container mt-20 scroll-mt-36">
      <Reveal>
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 className="text-2xl font-extrabold tracking-[-0.035em] text-primary sm:text-3xl">
              {title}
            </h2>
          </div>
          {action && (
            <Link
              href={action === "deals" ? "/shop?deals=true" : "/shop"}
              className="group flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-primary sm:text-sm"
            >
              <span className="hidden sm:inline">View all</span>
              <span className="sm:hidden">All</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          )}
        </div>
        {children}
      </Reveal>
    </section>
  );
}
