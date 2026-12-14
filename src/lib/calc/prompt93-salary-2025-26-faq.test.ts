import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { salaryPageContent } from "@/content/calc/salary";
import { calculateSalaryTax } from "./salary";

const EXPECTED_QUESTION = "Can I use this as an income tax calculator 2025-26 Pakistan?";
const EXPECTED_EN_ANSWER =
  "Yes. This page works as a salary tax calculator 2025-26 Pakistan as well as for the current year: select 2025-26 in the Tax Year option above and enter your monthly or annual gross salary, and the calculator applies that year's salaried slabs and shows the tax, take-home pay and slab breakdown for 2025-26. Leave the Tax Year on 2026-27 if you want the current year's deduction. The two years use different slabs, so always check which tax year is selected before comparing figures with a payslip or an FBR notice.";
const EXPECTED_ROMAN_ANSWER =
  "Ji haan. Ye page salary tax calculator 2025-26 Pakistan ke tor par bhi kaam karta hai aur current year ke liye bhi: upar Tax Year option mein 2025-26 select karein aur apni monthly ya annual gross salary likhein, calculator us saal ke salaried slabs laga kar 2025-26 ka tax, take-home pay aur slab breakdown dikha dega. Agar current year ki deduction chahiye to Tax Year 2026-27 par hi rehne dein. Dono saalon ke slabs mukhtalif hain, is liye payslip ya FBR notice se figures compare karne se pehle hamesha check kar lein ke konsa tax year select hai.";

describe("Prompt 93 — Salary FAQ: 'income tax calculator 2025-26 Pakistan'", () => {
  it("keeps title, meta description, canonical, and H1 unchanged", () => {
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

  it("places exact English FAQ right next to P90 FAQ and keeps tax-year guide text intact", () => {
    expect(salaryPageContent.howToUseSteps[1]).toBe(
      "Select the Tax Year (2026-27 is current; 2025-26 is available for prior year review)."
    );
    const p90Idx = salaryPageContent.faqs.findIndex(
      (f) => f.question === "Is this an income tax calculator for 2026-27?"
    );
    expect(p90Idx).toBe(8);
    const added = salaryPageContent.faqs[9];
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

  it("keeps 2026-27 Rs 100,000/mo unchanged, handles Rs 175,000/mo dynamically, and diverges above Rs 2.2M across 2026-27 vs 2025-26", () => {
    const r100k = calculateSalaryTax(100000, "monthly", "2026-27");
    expect(r100k.monthlyTax).toBe(500);
    expect(r100k.annualTax).toBe(6000);

    // At Rs 175,000/mo (Rs 2,100,000/yr <= Rs 2,200,000), slabs 1-3 are identical across both years, while slab count switches (8 vs 6)
    const r175kNew = calculateSalaryTax(175000, "monthly", "2026-27");
    const r175kPrior = calculateSalaryTax(175000, "monthly", "2025-26");
    expect(r175kNew.breakdown).toHaveLength(8);
    expect(r175kPrior.breakdown).toHaveLength(6);
    expect(r175kNew.monthlyTax).toBe(8750);
    expect(r175kPrior.monthlyTax).toBe(8750);

    // Above Rs 2,200,000/yr (e.g. Rs 250,000/mo = Rs 3,000,000/yr), tax changes between 2026-27 (20%) and 2025-26 (23%)
    const r250kNew = calculateSalaryTax(250000, "monthly", "2026-27");
    const r250kPrior = calculateSalaryTax(250000, "monthly", "2025-26");
    expect(r250kNew.annualTax).toBe(276000);
    expect(r250kNew.monthlyTax).toBe(23000);
    expect(r250kPrior.annualTax).toBe(300000);
    expect(r250kPrior.monthlyTax).toBe(25000);
  });
});
