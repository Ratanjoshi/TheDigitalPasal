"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, HeartHandshake, PackageCheck } from "lucide-react";
import { PageHeader } from "@/components/common/Shared";


export function AboutPage() {
  return (
    <>
      <PageHeader
        title="About The Digital Pasal"
        description="A premium frontend shopping concept built around clear choices, useful details and prices in Nepali rupees."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <section className="grid items-center gap-10 rounded-3xl bg-secondary p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              Our approach
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
              Good shopping starts with trust and clarity.
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              The Digital Pasal brings electronics, fashion, home, beauty, sports and accessories
              into one considered catalogue. Product details, stock, delivery costs and returns are
              presented without clutter so shoppers can make informed choices.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              This version is a frontend MVP with realistic mock data. It demonstrates the intended
              customer experience; it is not a live shop and does not process real purchases.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: BadgeCheck, value: "24", label: "Realistic sample products" },
              { icon: PackageCheck, value: "6", label: "Everyday categories" },
              { icon: HeartHandshake, value: "100%", label: "Frontend demonstration" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-background p-6 first:sm:col-span-2"
              >
                <stat.icon className="h-6 w-6 text-gold" />
                <p className="mt-4 text-4xl font-extrabold text-primary">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Quality you can compare",
              text: "Specifications, sample reviews and stock information help shoppers evaluate each product.",
            },
            {
              title: "Prices without surprises",
              text: "Discounts and delivery charges are calculated clearly before a mock order is created.",
            },
            {
              title: "Designed for Nepal",
              text: "NPR pricing, Nepali provinces and local phone validation shape the checkout experience.",
            },
          ].map((item) => (
            <article key={item.title} className="rounded-2xl border border-border p-6">
              <h3 className="text-lg font-bold text-primary">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.text}</p>
            </article>
          ))}
        </section>
        <div className="mt-12 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground"
          >
            Explore the catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
