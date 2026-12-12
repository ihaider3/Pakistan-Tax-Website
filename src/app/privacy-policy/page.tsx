import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import { siteConfig } from "@/content/pages";
import { siteUrl } from "@/config/site";
import { AdsterraNativeBanner } from "@/components/AdsterraSlot";

export const metadata: Metadata = {
  title: "Privacy Policy — CalculationHub | 100% Client-Side",
  description:
    "Your calculator inputs never leave your device — computed on your phone or browser, never sent to our servers. Feedback you choose to send is stored so we can read it; anonymous visit counts help us improve the site.",
  alternates: {
    canonical: `${siteUrl}/privacy-policy`,
  },
  openGraph: {
    title: "Privacy Policy — CalculationHub | 100% Client-Side",
    description:
      "Your calculator inputs never leave your device — computed on your phone or browser, never sent to our servers. Feedback you choose to send is stored so we can read it; anonymous visit counts help us improve the site.",
    url: `${siteUrl}/privacy-policy`,
    type: "website",
    siteName: "CalculationHub",
    images: [
      {
        url: "/images/og-share-1200x630.png",
        width: 1200,
        height: 630,
        alt: "CalculationHub — Privacy Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — CalculationHub | 100% Client-Side",
    description:
      "Your calculator inputs never leave your device — computed on your phone or browser, never sent to our servers. Feedback you choose to send is stored so we can read it; anonymous visit counts help us improve the site.",
    images: ["/images/og-share-1200x630.png"],
  },
};

export default function PrivacyPolicyPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Privacy Policy — CalculationHub | 100% Client-Side",
    url: `${siteUrl}/privacy-policy`,
    inLanguage: "en-PK",
    isPartOf: { "@id": `${siteUrl}/#website` },
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Breadcrumb items={[{ label: "Privacy Policy", href: "/privacy-policy" }]} />
      <div>
        <span className="text-xs font-bold text-accent uppercase tracking-widest bg-accent-soft px-2.5 py-1 rounded-full border border-accent/20">
          Privacy Policy
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-2">
          Your Numbers Never Leave Your Device
        </h1>
        <p className="text-base text-appText-muted mt-2">
          Your numbers never leave your device. Read how we protect your personal financial privacy.
        </p>
      </div>

      <div className="space-y-6 text-sm sm:text-base text-appText leading-relaxed">
        <div className="p-5 bg-accent-soft rounded-xl border border-accent/30 space-y-2">
          <h2 className="text-lg font-bold text-accent">What Stays on Your Device</h2>
          <p className="text-appText">
            When you enter your salary, cash balances, property valuations, or family size into any calculator on <strong>{siteConfig.brandName}</strong>, that information is processed inside your device&apos;s web browser and is never sent to our servers.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-primary">1. Your Calculator Inputs Stay on Your Device</h2>
          <p>
            When you enter your salary, cash balances, property valuations, or family size into any calculator on CalculationHub, that information is processed only inside your device&apos;s web browser. It is never sent to our servers and never stored on our servers. Your recent calculations (maximum 10) are saved only in your own browser&apos;s local storage on your device, with a per-row delete option and a Clear button — closing or refreshing the tab does not delete that on-device history; only you can clear it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-primary">2. What We Do Store</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Feedback you send:</strong> when you submit feedback, your message is stored in our database (Supabase) and emailed to our team (Resend) so we can read it and act on it. Feedback is optional and is only sent when you press submit.
            </li>
            <li>
              <strong>Anonymous usage counts:</strong> we record page views and per-tool usage counts through a privacy-first beacon (<code>POST /api/track</code>) using hashed visitor IDs. No raw IP address is stored, no cookies are used for this, no names or email addresses are collected, and the numbers you enter into a calculator are never recorded. Daily summaries are kept; raw rows are deleted after 90 days.
            </li>
            <li>
              <strong>Live gold and silver rates:</strong> the Zakat calculator fetches current gold and silver rates from public rate APIs. No personal data is sent with those requests.
            </li>
            <li>
              <strong>Advertising:</strong> the site loads third-party advertising scripts (Google AdSense, Adsterra). Those providers may use cookies under their own privacy policies.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-primary">3. No Account Registration or Login</h2>
          <p>
            You will never be asked to sign up, provide an email address, or log in to use our calculators. All tools are 100% free and open for public benefit.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-primary">4. Analytics &amp; Cookies</h2>
          <p>
            The site counts visits and calculator uses to improve the website. It records only the page visited, the tool used, the device type, and the referrer domain. It uses no cookies, stores no IP address, name, or email for analytics, and never records the numbers entered into a calculator.
          </p>
          <p className="text-xs sm:text-sm text-appText-muted italic bg-surface p-3 rounded-lg border border-appBorder">
            <strong>Roman Urdu:</strong> Website par sirf visit count aur calculator istemal ka record rakha jata hai taa ke service behtar ki ja sake; koi zaati maloomat, IP address ya calculator mein likhi gayi raqam kabhi save nahi ki jati.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-primary">5. Contacting Us</h2>
          <p>
            If you have questions regarding this privacy policy or our technical architecture, please reach out via our{" "}
            <Link href="/contact" prefetch={false} className="text-accent font-semibold hover:underline">
              Contact Page
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-primary">6. User Feedback &amp; Defect Reports</h2>
          <p>
            When you voluntarily submit a bug report, feedback, or feature suggestion using our on-site feedback button, we collect your selected category, calculator context, message, optional rating, optional name, optional email address, optional screenshot, and submission date. This information is collected solely to fix technical defects, verify statutory tax calculations, and improve the website.
          </p>
          <p>
            Feedback submissions are never published publicly and are accessible exclusively to the website administrator in a password-protected dashboard. Screenshots are stored in private cloud storage and never exposed to the public. Providing your name or email is completely optional; if provided, your email is never shared, sold, or used for marketing. You can request permanent deletion of any feedback you submitted at any time by emailing us at{" "}
            <a href="mailto:contact@calculationhubs.com" className="text-accent font-semibold hover:underline">
              contact@calculationhubs.com
            </a>
            .
          </p>
          <p className="text-xs sm:text-sm text-appText-muted italic bg-surface p-3 rounded-lg border border-appBorder">
            <strong>Roman Urdu:</strong> Aapka feedback, suggestion ya screenshot sirf website ko behtar banane aur masail hal karne ke liye istemal hota hai, kabhi public nahi kiya jata, aur aap contact@calculationhubs.com par email kar ke apna data delete karwa sakte hain.
          </p>
        </section>

        <AdsterraNativeBanner className="px-0 mt-4" />
      </div>
    </div>
  );
}

