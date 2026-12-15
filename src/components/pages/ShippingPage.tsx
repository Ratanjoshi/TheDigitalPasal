"use client";


import { InfoPage } from "@/components/common/InfoPage";


export function ShippingPage() {
  return (
    <InfoPage
      title="Shipping Information"
      description="These are sample rules used by the frontend calculator. No real courier or delivery is arranged."
      sections={[
        {
          title: "Standard delivery",
          body: [
            "Standard delivery is free when the discounted product subtotal is NPR 3,000 or more. Below that threshold, the demo adds NPR 250.",
            "Mock standard orders show an estimated delivery date five calendar days after placement. A production shop would need location-specific estimates and courier confirmation.",
          ],
        },
        {
          title: "Express delivery",
          body: [
            "Express delivery adds NPR 650 regardless of order value. Mock express orders show an estimated delivery date two calendar days after placement.",
            "This option demonstrates the selection and total-calculation experience only. Same-day or express availability must not be promised to real customers without a fulfilment service.",
          ],
        },
        {
          title: "Delivery addresses",
          body: [
            "Checkout collects province, district, city or municipality, complete address and a Nepali phone number. These details are saved with the mock order only in the current browser.",
            "A real launch needs address verification, delivery-area rules, courier rates, failed-delivery handling and customer notifications.",
          ],
        },
        {
          title: "Tracking demo orders",
          body: [
            "Use the generated order number and checkout phone on the Track Order page. New mock orders begin at Order Placed; their status does not advance automatically.",
            "The separate demo order TDP-DEMO2026 shows a Shipped timeline. No live carrier tracking data is used.",
          ],
        },
      ]}
    />
  );
}
