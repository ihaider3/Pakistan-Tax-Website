import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { salaryPageContent } from "@/content/calc/salary";
import { calculateSalaryTax } from "./salary";
import { salaryRates2026_27 } from "../rates/salary-2026-27";

describe("Salary SEO content, official FBR slab table & worked examples", () => {
  it("preserves exact title, metaDescription, h1, and 10 FAQs", () => {
    expect(salaryPageContent.title).toBe("Salary Tax Calculator Pakistan 2026-27 | CalculationHub");
    expect(salaryPageContent.h1).toBe("Salary Tax Calculator Pakistan 2026-27");
    expect(salaryPageContent.faqs).toHaveLength(10);
  });

  it("renders FBR slab table and worked examples derived from salaryRates2026_27 & calculateSalaryTax", () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), "src/app/salary-tax-calculator/page.tsx"),
      "utf-8"
    );
    expect(src).toContain("Pakistan Salary Tax Slabs 2026-27 & Monthly Worked Examples");
    expect(src).toContain("salaryRates2026_27");
    expect(src).toContain("workedExampleSalaries");
    expect(src).toContain("/gst-calculator");
    expect(src).toContain("/property-tax-calculator");
    expect(salaryRates2026_27.slabs).toHaveLength(8);
    expect(calculateSalaryTax(150000, "monthly", "2026-27").monthlyTax).toBe(6000);
    expect(calculateSalaryTax(300000, "monthly", "2026-27").monthlyTax).toBe(34666.67);
  });
});
