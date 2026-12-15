"use client";


import { InfoPage } from "@/components/common/InfoPage";


export function TermsPage() {
  return (
    <InfoPage
      title="Terms and Conditions"
      description="Demo terms last updated 11 December 2026. By using this preview, you acknowledge its demonstration-only nature."
      sections={[
        {
          title: "Demonstration only",
          body: [
            "The Digital Pasal in its current form is a frontend MVP. Product listings, prices, ratings, reviews, stock and orders are sample content.",
            "Creating a mock order does not form a sales contract, reserve stock, take payment or arrange delivery. No real goods or services are supplied through this version.",
          ],
        },
        {
          title: "Demo accounts and acceptable use",
          body: [
            "Local profiles are provided to demonstrate account screens and do not create secure server accounts. Do not enter sensitive information or reuse a real password.",
            "You may explore, test and demonstrate the interface. Do not attempt to misuse external image services, misrepresent mock orders as genuine purchases or present sample contact details as verified business information.",
          ],
        },
        {
          title: "Prices and product information",
          body: [
            "NPR prices, discounts, stock counts and delivery estimates demonstrate interface rules only. They can be changed as the mock catalogue evolves and are not binding offers.",
            "Product photographs may be generated or stock imagery and may not exactly match the named sample product. Specifications and sample reviews are illustrative.",
          ],
        },
        {
          title: "Production requirements",
          body: [
            "Before operating publicly as a shop, the owner must provide verified business details, genuine product data, secure accounts, server-side order handling, appropriate payment integration and legally reviewed commercial terms.",
            "The frontend code is provided as a project foundation. Production security, compliance and fulfilment processes remain separate implementation responsibilities.",
          ],
        },
      ]}
    />
  );
}
