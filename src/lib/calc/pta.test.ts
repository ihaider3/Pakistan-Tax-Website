import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { calculatePtaTax } from "./pta";
import { ptaPageContent } from "@/content/calc/pta";
import { calculateSalaryTax } from "./salary";
import { calculateZakat } from "./zakat";
import { calculateGst } from "./gst";

describe("PTA Tax Calculator (7th Tool) — Exact FBR S.R.O. 1064(I)/2026 Slabs & Integration", () => {
  it("Test 1: USD 300, rate 280, CNIC, filer -> Rs 28,274", () => {
    const res = calculatePtaTax(300, 280, "cnic", "filer");
    expect(res.customsValuePkr).toBe(84000);
    expect(res.customsDuty).toBe(0);
    expect(res.regulatoryDuty).toBe(8800);
    expect(res.salesTax).toBe(16704);
    expect(res.handsetLevy).toBe(1800);
    expect(res.incomeTax).toBe(970);
    expect(res.totalTax).toBe(28274);
  });

  it("Test 2: USD 300, rate 280, Passport -> Rs 27,304 (income tax 0)", () => {
    const res = calculatePtaTax(300, 280, "passport", "non-filer");
    expect(res.incomeTax).toBe(0);
    expect(res.totalTax).toBe(27304);
  });

  it("Test 3: USD 600, rate 280, CNIC, filer -> Rs 83,500", () => {
    const res = calculatePtaTax(600, 280, "cnic", "filer");
    expect(res.customsValuePkr).toBe(168000);
    expect(res.regulatoryDuty).toBe(17600);
    expect(res.salesTaxRate).toBe(0.25);
    expect(res.salesTax).toBe(46400);
    expect(res.handsetLevy).toBe(8000);
    expect(res.incomeTax).toBe(11500);
    expect(res.totalTax).toBe(83500);
  });

  it("Test 4: USD 600, rate 280, CNIC, non-filer -> Rs 95,000 (income tax 23,000)", () => {
    const res = calculatePtaTax(600, 280, "cnic", "non-filer");
    expect(res.incomeTax).toBe(23000);
    expect(res.totalTax).toBe(95000);
  });

  it("Test 5 (TRAP): USD 45, rate 277, CNIC, filer -> Rs 5,375.70", () => {
    const res = calculatePtaTax(45, 277, "cnic", "filer");
    expect(res.regulatoryDuty).toBe(2400);
    expect(res.salesTax).toBe(2675.7);
    expect(res.handsetLevy).toBe(200);
    expect(res.incomeTax).toBe(100);
    expect(res.totalTax).toBe(5375.7);
  });

  it("Test 6: USD 25, rate 280, CNIC, filer -> Rs 1,743.20", () => {
    const res = calculatePtaTax(25, 280, "cnic", "filer");
    expect(res.regulatoryDuty).toBe(240);
    expect(res.salesTax).toBe(1303.2);
    expect(res.handsetLevy).toBe(100);
    expect(res.incomeTax).toBe(100);
    expect(res.totalTax).toBe(1743.2);
  });

  it("verifies Above USD 700 slab levy is Rs 16,000", () => {
    const res = calculatePtaTax(800, 280, "cnic", "filer");
    expect(res.regulatoryDuty).toBe(17600);
    expect(res.handsetLevy).toBe(16000);
    expect(res.incomeTax).toBe(11500);
  });

  it("preserves prior calculator regressions (Salary, Zakat, GST)", () => {
    expect(calculateSalaryTax(150000, "monthly", "2026-27").monthlyTax).toBe(6000);
    expect(
      calculateZakat({ cashInHand: 500000, silverRatePerTola: 4722.74 }).zakatDue
    ).toBe(12500);
    expect(calculateGst(100000, "remove", 18).gstAmount).toBe(15254.24);
  });

  it("removes /pta-tax-calculator 308 redirect, keeps other redirects intact, and adds URL to sitemap (15 URLs)", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects.find((r) => r.source === "/pta-tax-calculator")).toBeUndefined();
    expect(redirects.find((r) => r.source === "/capital-gains-tax-calculator")?.destination).toBe(
      "/property-tax-calculator"
    );
    expect(redirects.find((r) => r.source === "/terms")?.destination).toBe("/disclaimer");

    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>.*?<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    expect(sitemap).toContain("https://calculationhubs.com/pta-tax-calculator");
  });

  it("verifies USD 300 at Rs 290/USD CNIC filer dynamically computes Rs 28,814", () => {
    const res = calculatePtaTax(300, 290, "cnic", "filer");
    expect(res.customsValuePkr).toBe(87000);
    expect(res.regulatoryDuty).toBe(8800);
    expect(res.salesTax).toBe(17244);
    expect(res.handsetLevy).toBe(1800);
    expect(res.incomeTax).toBe(970);
    expect(res.totalTax).toBe(28814);
  });

  it("verifies PTA metadata, 6 required FAQs, and 0% customs duty disclosure", () => {
    expect(ptaPageContent.title).toBe(
      "PTA Tax Calculator Pakistan 2026-27 — Mobile Phone Tax | CalculationHub"
    );
    expect(ptaPageContent.h1).toBe("PTA Tax Calculator Pakistan");
    expect(ptaPageContent.metaDescription.length).toBeGreaterThanOrEqual(148);
    expect(ptaPageContent.metaDescription.length).toBeLessThanOrEqual(160);
    expect(ptaPageContent.faqs.map((f) => f.question)).toEqual([
      "How much is PTA tax on a mobile phone in Pakistan?",
      "Is PTA tax different for filer and non-filer?",
      "Do I pay PTA tax on passport or CNIC?",
      "Why is my DIRBS PSID amount different from this calculator?",
      "Is customs duty charged on smartphones in Pakistan?",
      "How to check PTA tax on mobile? (PTA tax check online)",
    ]);
  });
});
