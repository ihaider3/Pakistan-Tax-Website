import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { calculateSalaryTax } from "./salary";
import { calculateZakat } from "./zakat";
import { salaryPageContent } from "@/content/calc/salary";

function countIncomeTaxCalculator(text: string): number {
  return text.toLowerCase().match(/income tax calculator/g)?.length ?? 0;
}

describe("Salary Page SEO — Exact phrase 'income tax calculator Pakistan' in FAQ", () => {
  it("Row 1: Salary Rs 150,000/month -> Tax Rs 6,000/month (annual Rs 72,000)", () => {
    const res = calculateSalaryTax(150000, "monthly", "2026-27");
    expect(res.monthlyTax).toBe(6000);
    expect(res.annualTax).toBe(72000);
  });

  it("Row 2: Salary Rs 100,000/month -> Tax Rs 500/month (annual Rs 6,000)", () => {
    const res = calculateSalaryTax(100000, "monthly", "2026-27");
    expect(res.monthlyTax).toBe(500);
    expect(res.annualTax).toBe(6000);
  });

  it("Row 3: Keeps position 6 FAQ intact and keeps 'income tax calculator' confined to FAQs #6, #9, and #10", () => {
    expect(salaryPageContent.faqs).toHaveLength(10);
    const faq = salaryPageContent.faqs[5];
    expect(faq.question).toBe("Is this an income tax calculator for Pakistan?");
    expect(faq.answer).toBe(
      "Yes — this salary tax calculator is an income tax calculator for Pakistan: it calculates the income tax on your salary using the TY2027 slabs (Finance Act 2026), deducted at source by the employer under section 149 of the Income Tax Ordinance 2001. Enter your monthly salary above and the calculator shows your monthly and annual income tax. No figure may be hardcoded in the answer — the calculator on this page already computes it live."
    );
    expect(countIncomeTaxCalculator(faq.question)).toBe(1);
    expect(countIncomeTaxCalculator(faq.answer)).toBe(1);

    // Ensure phrase appears only in FAQs #6, #9, and #10 within salaryPageContent
    const allContentStrings = [
      salaryPageContent.title,
      salaryPageContent.metaDescription,
      salaryPageContent.h1,
      ...salaryPageContent.keywords,
      salaryPageContent.intro,
      salaryPageContent.romanUrduIntro,
      salaryPageContent.englishIntro,
      ...salaryPageContent.howToUseSteps,
      salaryPageContent.formulaTitle,
      salaryPageContent.formulaDescription,
      salaryPageContent.workedExample.title,
      salaryPageContent.workedExample.description,
      ...salaryPageContent.workedExample.bulletPoints,
      salaryPageContent.source,
      salaryPageContent.sourceDocument,
      salaryPageContent.disclaimer,
      ...salaryPageContent.faqs.flatMap((f) => [f.question, f.answer]),
    ].join("\n");
    expect(countIncomeTaxCalculator(allContentStrings)).toBe(5);
  });

  it("Row 4: Homepage and Salary titles remain unchanged", () => {
    const homeSrc = fs.readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf-8");
    const salaryLayoutSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/salary-tax-calculator/layout.tsx"),
      "utf-8"
    );
    expect(homeSrc).toContain(
      "CalculationHub | Pakistan Tax Calculator 2026-27 — Salary Tax, Zakat, Property & GST"
    );
    expect(salaryLayoutSrc).toContain(
      'title: "Salary Tax Calculator Pakistan 2026-27 | CalculationHub"'
    );
    expect(salaryPageContent.title).toBe(
      "Salary Tax Calculator Pakistan 2026-27 | CalculationHub"
    );
  });

  it("Row 5 (TRAP): Salary Rs 123,456/month -> Tax Rs 3,080.16/month (annual Rs 36,961.92)", () => {
    const res = calculateSalaryTax(123456, "monthly", "2026-27");
    expect(res.annualTax).toBe(36961.92);
    expect(res.monthlyTax).toBe(3080.16);
  });

  it("Row 6 (TRAP): Salary Rs 275,000/month -> Tax Rs 28,416.67/month (annual Rs 341,000)", () => {
    const res = calculateSalaryTax(275000, "monthly", "2026-27");
    expect(res.annualSalary).toBe(3300000);
    expect(res.annualTax).toBe(341000);
    expect(res.monthlyTax).toBe(28416.67);
  });

  it("Row 7: Zakat cash Rs 500,000 -> Zakat due Rs 12,500", () => {
    const res = calculateZakat({
      cashInHand: 500000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 0,
      goldRatePerTola: 366778,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: 4257,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(res.zakatDue).toBe(12500);
  });

  it("Row 8: All 9 prior Salary FAQs remain unchanged and P93 FAQ is 10th", () => {
    const qs = salaryPageContent.faqs.map((f) => f.question);
    expect(qs).toEqual([
      "50,000 salary par tax hai?",
      "Tax year 2026-27 kab se shuru hua?",
      "Surcharge khatam hua?",
      "Take-home kaise nikalein?",
      "Kia freelance ya business income is calculator mein shamil hai?",
      "Is this an income tax calculator for Pakistan?",
      "How much tax is deducted from my salary every month in Pakistan?",
      "How is salary tax calculated for 2026-27?",
      "Is this an income tax calculator for 2026-27?",
      "Can I use this as an income tax calculator 2025-26 Pakistan?",
    ]);
  });
});
