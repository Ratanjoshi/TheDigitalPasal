import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "./providers";
import { SiteLayout } from "@/components/layout/SiteLayout";

export const metadata: Metadata = {
  title: {
    default: "The Digital Pasal — Electronics & Gadgets in Nepal",
    template: "%s | The Digital Pasal",
  },
  description:
    "Shop smartphones, laptops, audio and smart home gadgets online with fast delivery across Nepal.",
  authors: [{ name: "The Digital Pasal" }],
  icons: { icon: "/favicon.png" },
  openGraph: {
    type: "website",
    title: "The Digital Pasal — Electronics & Gadgets in Nepal",
    description:
      "Shop smartphones, laptops, audio and smart home gadgets online with fast delivery across Nepal.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        <Providers>
          <SiteLayout>{children}</SiteLayout>
        </Providers>
      </body>
    </html>
  );
}
