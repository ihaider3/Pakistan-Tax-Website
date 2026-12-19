import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/config/site";
import Breadcrumb from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Pakistan Tax & Zakat Guides 2026-27 | CalculationHub",
  description:
    "Plain-English and Roman Urdu guides to Pakistan salary tax, Zakat, property tax, GST, Fitrana, Ushr and PTA tax — with FBR slab tables and worked examples.",
  alternates: { canonical: `${siteUrl}/guides` },
  openGraph: {
    title: "Pakistan Tax & Zakat Guides 2026-27 | CalculationHub",
    description:
      "Plain-English and Roman Urdu guides to Pakistan salary tax, Zakat, property tax, GST, Fitrana, Ushr and PTA tax — with FBR slab tables and worked examples.",
    url: `${siteUrl}/guides`,
    type: "website",
    siteName: "CalculationHub",
    images: [{ url: "/images/og-share-1200x630.png", width: 1200, height: 630, alt: "CalculationHub Guides" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pakistan Tax & Zakat Guides 2026-27 | CalculationHub",
    description:
      "Plain-English and Roman Urdu guides to Pakistan salary tax, Zakat, property tax, GST, Fitrana, Ushr and PTA tax.",
    images: ["/images/og-share-1200x630.png"],
  },
};

const guides = [
  {
    href: "/guides/how-to-calculate-salary-tax-pakistan-2026-27",
    title: "How to Calculate Salary Tax in Pakistan 2026-27",
    text: "FBR Section 149 slabs explained step by step, with worked examples at Rs 75,000 to Rs 400,000 a month and a Roman Urdu summary.",
  },
];

export default function GuidesPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Pakistan Tax & Zakat Guides 2026-27 | CalculationHub",
    url: `${siteUrl}/guides`,
    inLanguage: "en-PK",
    isPartOf: { "@id": `${siteUrl}/#website` },
    hasPart: guides.map((g) => ({ "@type": "Article", name: g.title, url: `${siteUrl}${g.href}` })),
  };
  return (
    <div className="max-w-[800px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Breadcrumb items={[{ label: "Guides" }]} />
      <header>
        <span className="text-xs font-bold text-accent uppercase tracking-widest bg-accent-soft px-2.5 py-1 rounded-full border border-accent/20">
          Guides
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-2">
          Pakistan Tax &amp; Zakat Guides 2026-27
        </h1>
        <p className="text-base text-appText-muted mt-2">
          Step-by-step guides in plain English and Roman Urdu, built on the same official FBR and
          statutory sources as our calculators. Read the guide, then check your own figure in the
          matching calculator — no login, and your numbers never leave your phone.
        </p>
      </header>
      <section className="space-y-4">
        {guides.map((g) => (
          <article key={g.href} className="bg-surface p-6 rounded-xl border border-appBorder space-y-2">
            <h2 className="text-lg font-bold text-primary">
              <Link href={g.href} className="hover:underline">{g.title}</Link>
            </h2>
            <p className="text-sm sm:text-base text-appText-muted">{g.text}</p>
            <Link href={g.href} className="inline-flex items-center gap-1 text-accent font-semibold hover:underline">
              Read the guide →
            </Link>
          </article>
        ))}
      </section>
      <section className="space-y-3 text-sm sm:text-base text-appText leading-relaxed">
        <h2 className="text-xl font-bold text-primary">More guides coming</h2>
        <p className="text-appText-muted">
          Guides for Zakat on gold and cash, property advance tax under Sections 236C and 236K,
          GST, Fitrana, Ushr and PTA mobile tax are being added one at a time, each checked
          against its official source. Until then, every calculator page already carries its rate
          table and worked examples, and the{" "}
          <Link href="/methodology" className="text-accent font-semibold hover:underline">methodology page</Link>{" "}
          lists the statutory source behind each one.
        </p>
      </section>
    </div>
  );
}
