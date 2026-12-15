"use client";

import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUp, ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

type FooterLink = { label: string; href: string };

const shopLinks: FooterLink[] = [
  { label: "All Products", href: "/shop" },
  { label: "New Arrivals", href: "/shop?newArrival=true" },
  { label: "Best Sellers", href: "/shop?bestSeller=true" },
  { label: "Special Offers", href: "/shop?deals=true" },
];

const supportLinks: FooterLink[] = [
  { label: "Contact Us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
  { label: "Shipping", href: "/shipping-policy" },
  { label: "Returns & Refunds", href: "/return-policy" },
  { label: "Track Order", href: "/track-order" },
];

const accountLinks: FooterLink[] = [
  { label: "My Account", href: "/profile" },
  { label: "My Orders", href: "/profile?tab=orders" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Shopping Cart", href: "/cart" },
  { label: "Login", href: "/login" },
];

export function Footer() {
  return (
    <footer className="mt-24">
      <div className="border-t-2 border-gold bg-navy text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo inverted />
            <p className="mt-5 max-w-sm text-sm leading-7 text-primary-foreground/65">
              Nepal&apos;s considered destination for quality electronics, lifestyle products and
              everyday essentials.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold transition hover:gap-3"
            >
              Our approach <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-2">
            <FooterColumn title="Shop" links={shopLinks} />
          </div>
          <div className="lg:col-span-2">
            <FooterColumn title="Support" links={supportLinks} />
          </div>
          <div className="lg:col-span-2">
            <FooterColumn title="Account" links={accountLinks} />
          </div>
          <div className="sm:col-span-2 lg:col-span-2">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold">
              Get in touch
            </h3>
            <ul className="mt-5 space-y-4 text-xs leading-5 text-primary-foreground/65">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  New Road, Kathmandu, Nepal <span className="opacity-60">(sample)</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                Business phone to be added
              </li>
              <li>
                <a
                  href="mailto:hello@thedigitalpasal.com"
                  className="flex gap-3 break-all transition hover:text-primary-foreground"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  hello@thedigitalpasal.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-5 text-[11px] text-primary-foreground/50 sm:flex-row">
            <p>© 2026 The Digital Pasal. Frontend demonstration.</p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <Link href="/privacy-policy" className="transition hover:text-primary-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-primary-foreground">
                Terms
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="flex items-center gap-1.5 font-semibold text-primary-foreground/70 transition hover:text-gold"
              >
                Back to top
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold">{title}</h3>
      <ul className="mt-5 space-y-3.5 text-xs text-primary-foreground/65">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="transition hover:pl-1 hover:text-primary-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
