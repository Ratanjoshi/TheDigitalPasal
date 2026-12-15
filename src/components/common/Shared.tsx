"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatNpr } from "@/data/catalog";
import { calculateTotals, type DeliveryMethod, type PricedItem } from "@/lib/commerce";

export const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition placeholder:text-muted-foreground hover:border-primary/30 focus:border-primary focus:ring-4 focus:ring-primary/10";

export function PageHeader({
  title,
  description,
  crumbs = [],
}: {
  title: string;
  description?: string;
  crumbs?: Array<{ label: string; to?: string }>;
}) {
  return (
    <section className="border-b border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <span aria-hidden="true" className="mb-5 block h-1 w-12 rounded-full bg-gold" />
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" />
              {crumb.to ? (
                <Link href={crumb.to} className="hover:text-primary">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
            </span>
          ))}
          {crumbs.length === 0 && (
            <>
              <ChevronRight className="h-3 w-3" />
              <span aria-current="page">{title}</span>
            </>
          )}
        </nav>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action = "Continue shopping",
  to = "/shop",
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: string;
  to?: string;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-dashed border-border bg-secondary px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-background text-primary shadow-card">
        {icon ?? <ShoppingBag className="h-7 w-7" />}
      </span>
      <h2 className="mt-6 text-2xl font-bold text-primary">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
      <Link
        href={to}
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-navy"
      >
        {action}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function QuantitySelector({
  value,
  max,
  onChange,
  label = "Quantity",
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
}) {
  return (
    <div
      className="inline-flex h-11 items-center rounded-lg border border-border bg-background"
      aria-label={label}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className="flex h-full w-10 items-center justify-center rounded-l-lg transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="h-4 w-4" />
      </button>
      <input
        aria-label={label}
        type="number"
        min={1}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-full w-12 border-x border-border bg-transparent text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex h-full w-10 items-center justify-center rounded-r-lg transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function PriceSummary({
  items,
  delivery = "standard",
  children,
}: {
  items: PricedItem[];
  delivery?: DeliveryMethod;
  children?: ReactNode;
}) {
  const totals = calculateTotals(items, delivery);
  return (
    <div>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-medium">{formatNpr(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Discount</dt>
          <dd className="font-medium text-success">−{formatNpr(totals.discount)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Delivery</dt>
          <dd className="font-medium">
            {totals.shipping === 0 ? "Free" : formatNpr(totals.shipping)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-border pt-4 text-base">
          <dt className="font-bold text-primary">Grand total</dt>
          <dd className="font-extrabold text-primary">{formatNpr(totals.total)}</dd>
        </div>
      </dl>
      {delivery === "standard" && totals.total < 3000 && (
        <p className="mt-4 rounded-lg bg-gold/10 p-3 text-xs leading-5 text-primary">
          Add {formatNpr(3000 - totals.total)} more for free standard delivery.
        </p>
      )}
      {children}
    </div>
  );
}

export function Field({
  label,
  error,
  optional,
  children,
}: {
  label: string;
  error?: string | undefined;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-foreground">
      <span>
        {label}
        {optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-xs font-normal text-destructive">
          {error}
        </span>
      )}
    </label>
  );
}

export function DemoNotice({
  children = "Frontend demonstration only. No real account, payment or order is sent to a server.",
}: {
  children?: ReactNode;
}) {
  return (
    <p className="rounded-lg border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-5 text-primary">
      {children}
    </p>
  );
}
