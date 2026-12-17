import type { Metadata } from "next";
import { siteUrl } from "@/config/site";

const ptaTitle = "PTA Tax Calculator Pakistan 2026-27 — Mobile Phone Tax | CalculationHub";
const ptaDescription =
  "Free PTA tax calculator for mobile phones in Pakistan 2026-27. Check CNIC or passport PTA approval tax with slab breakdown, 100% private and no login.";

export const metadata: Metadata = {
  title: ptaTitle,
  description: ptaDescription,
  alternates: {
    canonical: `${siteUrl}/pta-tax-calculator`,
  },
  openGraph: {
    title: ptaTitle,
    description: ptaDescription,
    url: `${siteUrl}/pta-tax-calculator`,
    type: "website",
    siteName: "CalculationHub",
    images: [
      {
        url: "/images/og-share-1200x630.png",
        width: 1200,
        height: 630,
        alt: "CalculationHub PTA Tax Calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: ptaTitle,
    description: ptaDescription,
    images: ["/images/og-share-1200x630.png"],
  },
};

export default function PtaTaxLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "PTA Tax Calculator",
        item: `${siteUrl}/pta-tax-calculator`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
    </>
  );
}
