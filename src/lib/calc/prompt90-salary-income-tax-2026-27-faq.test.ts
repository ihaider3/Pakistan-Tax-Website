import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { salaryPageContent } from "@/content/calc/salary";
import { calculateSalaryTax } from "./salary";

const EXPECTED_QUESTION = "Is this an income tax calculator for 2026-27?";
const EXPECTED_EN_ANSWER =
  "Yes. This page works as an income tax calculator 2026-27 for salaried individuals in Pakistan. It uses the official FBR salary slabs under Section 149 (Finance Act 2026, Tax Year 2027) — 8 slabs, with no tax up to Rs 600,000 a year. Enter your monthly gross salary to see your annual income tax, your monthly tax deduction and your take-home pay. For example, a salary of Rs 100,000 a month (Rs 1,200,000 a year) pays Rs 6,000 tax for the year, which is Rs 500 deducted per month. This calculator covers salary income only — business, rental and freelance income are taxed under different rates and are not included here.";
const EXPECTED_ROMAN_ANSWER =
  "Jee haan. Ye page Pakistan mein salaried afraad ke liye income tax calculator 2026-27 ka kaam karta hai. Is mein FBR ke official salary slabs (Section 149, Finance Act 2026, Tax Year 2027) istemal hote hain — kul 8 slabs, aur saal ke Rs 600,000 tak koi tax nahi. Apni monthly gross salary likhein aur annual income tax, monthly tax deduction aur take-home pay foran dekhein. Misal ke tor par Rs 100,000 mahana salary (saal ke Rs 1,200,000) par saal ka tax Rs 6,000 banta hai, yani har mahine Rs 500 katte hain. Ye calculator sirf salary income ke liye hai — business, rental aur freelance income par alag rates lagte hain, wo yahan shamil nahi.";

describe("Prompt 90 — Salary FAQ: income tax calculator 2026-27", () => {
  it("keeps title, description, canonical, and H1 unchanged", () => {
    const layoutSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/salary-tax-calculator/layout.tsx"),
      "utf-8"
    );
    expect(layoutSrc).toContain('title: "Salary Tax Calculator Pakistan 2026-27 | CalculationHub"');
    expect(layoutSrc).toContain(
      '"Free salary tax calculator Pakistan 2026-27 — calculate income tax on salary with official FBR slabs, monthly deduction, annual tax & take-home pay."'
    );
    expect(layoutSrc).toContain("canonical: `${siteUrl}/salary-tax-calculator`");
    expect(salaryPageContent.title).toBe("Salary Tax Calculator Pakistan 2026-27 | CalculationHub");
    expect(salaryPageContent.h1).toBe("Salary Tax Calculator Pakistan 2026-27");
  });

  it("adds exact English FAQ right next to 'How is salary tax calculated for 2026-27?'", () => {
    const idxPrev = salaryPageContent.faqs.findIndex(
      (f) => f.question === "How is salary tax calculated for 2026-27?"
    );
    expect(idxPrev).toBe(7);
    const added = salaryPageContent.faqs[8];
    expect(added.question).toBe(EXPECTED_QUESTION);
    expect(added.answer).toBe(EXPECTED_EN_ANSWER);
  });

  it("includes exact Roman Urdu answer in salary page component toggle map", () => {
    const pageSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/salary-tax-calculator/page.tsx"),
      "utf-8"
    );
    expect(pageSrc).toContain(EXPECTED_QUESTION);
    expect(pageSrc).toContain(EXPECTED_ROMAN_ANSWER);
  });

  it("computes Rs 100,000/month and TRAP Rs 200,000/month salary tax unchanged", () => {
    const r100k = calculateSalaryTax(100000, "monthly", "2026-27");
    expect(r100k.annualTax).toBe(6000);
    expect(r100k.monthlyTax).toBe(500);
    expect(r100k.monthlyTakeHome).toBe(99500);

    const r200k = calculateSalaryTax(200000, "monthly", "2026-27");
    expect(r200k.annualTax).toBe(156000);
    expect(r200k.monthlyTax).toBe(13000);
    expect(r200k.monthlyTakeHome).toBe(187000);
  });
});
