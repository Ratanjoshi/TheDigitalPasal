"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Heart, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { SocialLogin } from "@/components/auth/SocialLogin";

const benefits = [
  { icon: PackageCheck, title: "Track your orders", text: "See every order in one place." },
  { icon: Heart, title: "Save your favourites", text: "Keep a wishlist for later." },
  { icon: Truck, title: "Faster checkout", text: "Your details, ready when you are." },
];

const tabs = [
  { id: "login", label: "Login", to: "/login" },
  { id: "register", label: "Create account", to: "/register" },
] as const;

export function AuthLayout({
  active,
  title,
  children,
}: {
  /** Shows the tabs and social sign-in. Leave empty for other account pages. */
  active?: "login" | "register";
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-14">
      <div className="grid overflow-hidden rounded-3xl border border-border bg-background shadow-lift motion-safe:animate-[card-rise_0.45s_ease-out] lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
          <div>
            <h2 className="text-3xl font-extrabold leading-tight">Welcome to The Digital Pasal</h2>
            <ul className="mt-10 space-y-6">
              {benefits.map((benefit) => (
                <li key={benefit.title} className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/10">
                    <benefit.icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{benefit.title}</span>
                    <span className="mt-0.5 block text-xs text-primary-foreground/65">
                      {benefit.text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-10 flex items-center gap-2 text-xs text-primary-foreground/65">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Demo store: please do not use a real password.
          </p>
        </aside>
        <section className="min-w-0 p-5 sm:p-10">
          {active && (
            <nav aria-label="Account" className="grid grid-cols-2 rounded-xl bg-secondary p-1">
              {tabs.map((tab) => (
                <Link
                  key={tab.id}
                  href={tab.to}
                  aria-current={active === tab.id ? "page" : undefined}
                  className={`rounded-lg py-2.5 text-center text-sm font-bold transition ${active === tab.id ? "bg-background text-primary shadow-card" : "text-muted-foreground hover:text-primary"}`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
          )}
          <h1 className="my-7 text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
            {title}
          </h1>
          {active && <SocialLogin />}
          {children}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="font-semibold text-primary hover:underline">
              terms
            </Link>
            . <span className="lg:hidden">Demo store: do not use a real password.</span>
          </p>
        </section>
      </div>
    </div>
  );
}
