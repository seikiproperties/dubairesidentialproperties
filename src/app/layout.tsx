import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import Header from "@/components/Header";
import SiteEnquiry from "@/components/SiteEnquiry";
import { waDefaultMessage } from "@/lib/whatsapp";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import SitePopup from "@/components/SitePopup";
import Analytics from "@/components/Analytics";
import AttributionInit from "@/components/AttributionInit";
import JsonLd from "@/components/JsonLd";
import { known, site } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || site.siteUrl),
  title: {
    default: "Off-Plan Projects in Dubai — New Launches, Prices & Payment Plans | Dubai Residential Properties",
    template: "%s | Dubai Residential Properties",
  },
  description: "Every new Dubai launch, in one place. Compare off-plan projects by price, payment plan, handover date, area and developer. Get the price list on WhatsApp.",
  openGraph: { type: "website", siteName: site.siteName, locale: "en_GB", images: [{ url: "/brand/og-default.png", width: 1200, height: 630, alt: "Dubai Residential" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }], apple: "/apple-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0F1E33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">Skip to content</a>
        <Header />
        <div id="main" className="flex-1">{children}</div>
        <SiteEnquiry waMessage={waDefaultMessage} />
        <Footer />
        <WhatsAppFloat />
        <SitePopup waMessage={waDefaultMessage} />
        <AttributionInit />
        <Analytics />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: site.siteName,
            url: site.siteUrl,
            logo: `${site.siteUrl}/brand/logo-brown.png`,
            image: `${site.siteUrl}/brand/og-default.png`,
            email: site.email,
            telephone: site.phone,
            address: { "@type": "PostalAddress", ...(known(site.officeAddress) ? { streetAddress: site.officeAddress } : {}), addressLocality: "Dubai", addressCountry: "AE" },
          }}
        />
      </body>
    </html>
  );
}
