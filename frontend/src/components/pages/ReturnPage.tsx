"use client";


import { InfoPage } from "@/components/common/InfoPage";


export function ReturnPage() {
  return (
    <InfoPage
      title="Returns and Refunds"
      description="Sample policy for interface planning only. Mock orders cannot be returned or refunded because no real sale takes place."
      sections={[
        {
          title: "Seven-day return window",
          body: [
            "The sample policy allows return requests within 7 days of delivery for eligible unused products in original packaging, with accessories and proof of purchase.",
            "This text is a prototype policy and must be reviewed against actual products, supplier warranties, consumer law and business processes before launch.",
          ],
        },
        {
          title: "Category conditions",
          body: [
            "Opened beauty and personal-care products would normally be excluded for hygiene reasons unless faulty. Fashion size exchanges would require unworn items with tags.",
            "Electronics and accessories would require inspection and inclusion of supplied accessories. Large home products may need special collection arrangements.",
          ],
        },
        {
          title: "Refund demonstration",
          body: [
            "No refund interface is connected because this MVP does not collect money. Online payments are disabled, and cash-on-delivery orders are mock records in browser storage.",
            "A production shop must define refund approval, inspection timing, payment-provider processing, delivery-fee treatment and customer communication.",
          ],
        },
        {
          title: "Faulty or incorrect products",
          body: [
            "A real shop should provide a clear support process for damaged, faulty or incorrect items, including photo evidence, warranty assessment and replacement options.",
            "The demo contact form stores an enquiry only on your device and does not notify support, so it must not be used for genuine return requests.",
          ],
        },
      ]}
    />
  );
}
