"use client";

import type { ReactNode } from "react";
import { PageHeader } from "@/components/common/Shared";

export type InfoSection = { title: string; body: string[] };

export function InfoPage({
  title,
  description,
  sections,
  children,
}: {
  title: string;
  description: string;
  sections: InfoSection[];
  children?: ReactNode;
}) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="space-y-6">
          {sections.map((section, index) => (
            <section
              key={section.title}
              className="rounded-2xl border border-border bg-background p-6 sm:p-8"
            >
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-dark">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-primary">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-sm leading-7 text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
        {children}
      </div>
    </>
  );
}
