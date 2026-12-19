import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/config/site";
import Breadcrumb from "@/components/Breadcrumb";
import { salaryRates2026_27 } from "@/lib/rates/salary-2026-27";
import { calculateSalaryTax } from "@/lib/calc/salary";
import { formatRupees } from "@/lib/calc/money";

const slug = "/guides/how-to-calculate-salary-tax-pakistan-2026-27";
const title = "How to Calculate Salary Tax in Pakistan 2026-27 (FBR Slabs)";
const description =
  "Step-by-step guide to Pakistan salary tax 2026-27: FBR Section 149 slab table, worked examples from Rs 75,000 to Rs 400,000 a month, and Roman Urdu summary.";

export const metadata: Metadata = {
  title: `${title} | CalculationHub`,
  description,
  alternates: { canonical: `${siteUrl}${slug}` },
  openGraph: {
    title: `${title} | CalculationHub`,
    description,
    url: `${siteUrl}${slug}`,
    type: "article",
    siteName: "CalculationHub",
    images: [{ url: "/images/og-share-1200x630.png", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title: `${title} | CalculationHub`, description, images: ["/images/og-share-1200x630.png"] },
};

const exampleSalaries = [75000, 100000, 150000, 250000, 400000];

const faqs = [
  {
    q: "How is monthly salary tax deduction calculated in Pakistan?",
    a: "Your employer annualises your gross salary, applies the FBR Section 149 slabs for the tax year to get the annual tax, then deducts one-twelfth of it each month at source. For Tax Year 2026-27 the first Rs 600,000 a year (Rs 50,000 a month) is taxed at 0%.",
  },
  {
    q: "Is salary tax calculated on gross salary or take-home pay?",
    a: "On gross taxable salary before the tax deduction. Allowances that are part of taxable salary are included; your take-home pay is what remains after the monthly tax deduction and any other deductions such as provident fund.",
  },
  {
    q: "Why is my payslip tax different from the slab calculation?",
    a: "Common reasons are a mid-year salary change or bonus (the employer re-annualises), arrears paid in one month, or a different tax year being applied. Check which tax year and annualised salary your employer used before assuming an error.",
  },
  {
    q: "Do I still need to file a return if tax is deducted from my salary?",
    a: "Salary tax deduction does not remove the filing requirement for people who meet the FBR filing conditions. Filing also keeps you on the Active Taxpayers List, which lowers advance tax rates such as property tax under Sections 236C and 236K.",
  },
];

export default function SalaryTaxGuidePage() {
  const examples = exampleSalaries.map((m) => calculateSalaryTax(m, "monthly", "2026-27"));
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: `${siteUrl}${slug}`,
    inLanguage: "en-PK",
    datePublished: "2026-12-19",
    dateModified: "2026-12-19",
    author: { "@type": "Organization", name: "CalculationHub", url: siteUrl },
    publisher: { "@id": `${siteUrl}/#organization` },
    isPartOf: { "@id": `${siteUrl}/#website` },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <div className="max-w-[800px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Breadcrumb items={[{ label: "Guides", href: "/guides" }, { label: "Salary Tax Guide 2026-27" }]} />
      <header>
        <span className="text-xs font-bold text-accent uppercase tracking-widest bg-accent-soft px-2.5 py-1 rounded-full border border-accent/20">
          Salary Tax Guide
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-2">{title}</h1>
        <p className="text-base text-appText-muted mt-2">
          Salary tax in Pakistan is deducted by your employer under Section 149 of the Income Tax
          Ordinance 2001, using the slabs set by the Finance Act each year. This guide shows the
          Tax Year 2026-27 slabs, the four steps behind every payslip deduction, and worked
          examples you can check against your own salary. To calculate your exact figure, use the{" "}
          <Link href="/salary-tax-calculator" className="text-accent font-semibold hover:underline">
            Salary Tax Calculator
          </Link>
          .
        </p>
      </header>

      <section className="space-y-3 text-sm sm:text-base text-appText leading-relaxed">
        <h2 className="text-xl font-bold text-primary">The 4 steps behind your payslip deduction</h2>
        <ol className="list-decimal pl-5 space-y-1.5 text-appText-muted">
          <li><strong className="text-appText">Annualise:</strong> monthly gross salary × 12 gives your annual taxable salary.</li>
          <li><strong className="text-appText">Find your slab:</strong> match the annual figure to the FBR slab table below.</li>
          <li><strong className="text-appText">Apply the slab formula:</strong> fixed base tax plus the slab rate on the amount above the slab floor. Only the income inside each slab is taxed at that slab&apos;s rate — crossing into a higher slab never taxes your whole salary at the higher rate.</li>
          <li><strong className="text-appText">Divide by 12:</strong> annual tax ÷ 12 is the monthly deduction; the rest is your take-home pay before other deductions.</li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-primary">FBR salary tax slabs 2026-27 (Section 149)</h2>
        <div className="overflow-x-auto rounded-xl border border-appBorder">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left">
                <th className="px-4 py-3 font-bold text-primary">Annual taxable salary</th>
                <th className="px-4 py-3 font-bold text-primary">Tax</th>
              </tr>
            </thead>
            <tbody>
              {salaryRates2026_27.slabs.map((s) => (
                <tr key={s.description} className="border-t border-appBorder">
                  <td className="px-4 py-3 text-appText-muted">
                    {s.max === null
                      ? `Above ${formatRupees(s.min)}`
                      : `${formatRupees(s.min === 0 ? 0 : s.min + 1)} to ${formatRupees(s.max)}`}
                  </td>
                  <td className="px-4 py-3 text-appText-muted">{s.description.split(": ").slice(1).join(": ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-appText-muted">
          Source: {salaryRates2026_27.metadata.sourceDocument}, verified {salaryRates2026_27.metadata.lastVerified}.
          Full references are on the{" "}
          <Link href="/methodology" className="text-accent font-semibold hover:underline">methodology page</Link>.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-primary">Worked examples: monthly salary to take-home pay</h2>
        <div className="overflow-x-auto rounded-xl border border-appBorder">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left">
                <th className="px-4 py-3 font-bold text-primary">Monthly salary</th>
                <th className="px-4 py-3 font-bold text-primary">Annual tax</th>
                <th className="px-4 py-3 font-bold text-primary">Monthly tax</th>
                <th className="px-4 py-3 font-bold text-primary">Take-home</th>
              </tr>
            </thead>
            <tbody>
              {examples.map((e) => (
                <tr key={e.monthlySalary} className="border-t border-appBorder">
                  <td className="px-4 py-3 text-appText-muted">{formatRupees(e.monthlySalary)}</td>
                  <td className="px-4 py-3 text-appText-muted">{formatRupees(e.annualTax)}</td>
                  <td className="px-4 py-3 text-appText-muted">{formatRupees(e.monthlyTax)}</td>
                  <td className="px-4 py-3 text-appText-muted">{formatRupees(e.monthlyTakeHome)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm sm:text-base text-appText-muted leading-relaxed">
          For example, Rs 150,000 a month is Rs 1,800,000 a year, which falls in the third slab:
          Rs 6,000 plus 11% of the Rs 600,000 above Rs 1,200,000 equals Rs 72,000 a year, or
          Rs 6,000 deducted each month. Enter any salary in the{" "}
          <Link href="/salary-tax-calculator" className="text-accent font-semibold hover:underline">
            Salary Tax Calculator
          </Link>{" "}
          to see the same slab-by-slab breakdown for your own figure.
        </p>
      </section>

      <section className="bg-surface p-6 rounded-xl border border-appBorder space-y-2 text-sm sm:text-base leading-relaxed">
        <h2 className="text-lg font-bold text-primary">Roman Urdu mein mukhtasar</h2>
        <p className="text-appText-muted">
          Pakistan mein salary tax employer har mahine tankhwah se kaat kar FBR ko jama karta hai.
          Pehle saal ki kul salary nikali jati hai (mahana salary × 12), phir 2026-27 ke slabs
          lagte hain: saal ke pehle Rs 600,000 par koi tax nahi, us se upar har slab ka rate sirf
          usi hisse par lagta hai jo us slab mein aata hai. Saal ka tax 12 par taqseem karne se
          mahana katauti banti hai. Apni salary ka exact tax dekhne ke liye{" "}
          <Link href="/salary-tax-calculator" className="text-accent font-semibold hover:underline">
            Salary Tax Calculator
          </Link>{" "}
          istemal karein — koi login nahi, aur aap ke numbers aap ke phone se bahar nahi jate.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-primary">Frequently asked questions</h2>
        {faqs.map((f) => (
          <div key={f.q} className="space-y-1">
            <h3 className="font-bold text-primary">{f.q}</h3>
            <p className="text-sm sm:text-base text-appText-muted leading-relaxed">{f.a}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3 text-sm sm:text-base leading-relaxed">
        <h2 className="text-xl font-bold text-primary">Related calculators</h2>
        <p className="text-appText-muted">
          Buying or selling property? Filer status changes the advance tax under Sections 236C and
          236K — check it in the{" "}
          <Link href="/property-tax-calculator" className="text-accent font-semibold hover:underline">Property Tax Calculator</Link>.
          Paying Zakat on savings and gold is covered by the{" "}
          <Link href="/zakat-calculator" className="text-accent font-semibold hover:underline">Zakat Calculator</Link>,
          and all guides are listed on the{" "}
          <Link href="/guides" className="text-accent font-semibold hover:underline">guides index</Link>.
        </p>
      </section>
    </div>
  );
}
