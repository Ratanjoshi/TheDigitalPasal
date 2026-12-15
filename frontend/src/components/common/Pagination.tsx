"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

export function Pagination({
  currentPage,
  pageCount,
  onChange,
  label = "Product pagination",
}: {
  currentPage: number;
  pageCount: number;
  onChange: (page: number) => void;
  label?: string;
}) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label={label} className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onChange(currentPage - 1)}
        className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3 text-xs font-bold text-primary transition hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Previous</span>
      </button>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
        <button
          key={page}
          type="button"
          aria-label={`Go to page ${page}`}
          aria-current={currentPage === page ? "page" : undefined}
          onClick={() => onChange(page)}
          className={`h-10 min-w-10 rounded-xl border px-3 text-sm font-extrabold transition ${currentPage === page ? "border-primary bg-primary text-primary-foreground shadow-card" : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"}`}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage === pageCount}
        onClick={() => onChange(currentPage + 1)}
        className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3 text-xs font-bold text-primary transition hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
      >
        <span className="hidden sm:inline">Next</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
