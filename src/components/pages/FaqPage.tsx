"use client";

import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PageHeader } from "@/components/common/Shared";

const questions = [
  {
    q: "Is this a live online shop?",
    a: "No. This is a complete frontend MVP using mock products and browser storage. It does not send real orders, collect payments or contact a courier.",
  },
  {
    q: "How does free delivery work?",
    a: "In the demo rules, standard delivery is free when the discounted product total is NPR 3,000 or more. Below that, standard delivery costs NPR 250. Express delivery costs NPR 650.",
  },
  {
    q: "Can I pay by eSewa, Khalti or card?",
    a: "Not in this frontend MVP. Online payment is visibly disabled and marked as coming soon. A real backend and payment-provider merchant account are required before accepting online payments.",
  },
  {
    q: "Where are my cart and wishlist saved?",
    a: "They are saved in localStorage in this browser. They do not sync to another phone, browser or computer, and clearing site data removes them.",
  },
  {
    q: "How do I track an order?",
    a: "After a mock checkout, use the generated order number and checkout phone on the Track Order page. You can also use TDP-DEMO2026 with phone 9800000000 to preview a shipped order.",
  },
  {
    q: "What is the return window?",
    a: "The sample policy allows eligible unused products to be requested for return within 7 days of delivery. Opened personal-care products and some other items have special conditions. Read the full return policy for the demo rules.",
  },
  {
    q: "Is my demo account secure?",
    a: "No real authentication server is connected. Registration validates your password but never stores it. Do not enter a password you use elsewhere. For a production shop, secure backend authentication is essential.",
  },
  {
    q: "Do the product photos and reviews represent real stock?",
    a: "No. Products, prices, ratings and reviews are realistic sample content for the interface demonstration. Product photos include generated and externally hosted stock imagery.",
  },
];


export function FaqPage() {
  return (
    <>
      <PageHeader
        title="Frequently Asked Questions"
        description="Quick answers about shopping, demo orders, delivery, returns and browser storage."
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Accordion type="single" collapsible className="rounded-2xl border border-border px-6">
          {questions.map((item, index) => (
            <AccordionItem key={item.q} value={`question-${index}`}>
              <AccordionTrigger className="py-5 text-base font-semibold text-primary">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="max-w-3xl pb-5 leading-7 text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-8 rounded-2xl bg-secondary p-6 text-center">
          <h2 className="text-xl font-bold text-primary">Still curious?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try the demo enquiry form or browse the sample catalogue.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              href="/contact"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Contact Us
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary"
            >
              Browse Shop
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
