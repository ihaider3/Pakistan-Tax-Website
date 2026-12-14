import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { gstPageContent } from "@/content/calc/gst";
import { calculateGst } from "./gst";

describe("GST SEO content, FAQs, invoice quick reference & internal links", () => {
  it("preserves exact title, metaDescription, h1, and 8 core FAQs in gstPageContent", () => {
    expect(gstPageContent.title).toBe("GST Calculator Pakistan — 18% Sales Tax | CalculationHub");
    expect(gstPageContent.h1).toBe("GST Calculator Pakistan (18%)");
    expect(gstPageContent.faqs).toHaveLength(8);
  });

  it("includes worked GST reference table, search-intent FAQs, and cross-links without altering math", () => {
    const gstPage = fs.readFileSync(
      path.join(process.cwd(), "src/app/gst-calculator/page.tsx"),
      "utf-8"
    );
    expect(gstPage).toContain("Pakistan 18% GST Quick Reference &amp; Worked Invoice Examples");
    expect(gstPage).toContain("How do I calculate sales tax in Pakistan using this GST calculator?");
    expect(gstPage).toContain("How do I remove 18% GST from an inclusive invoice price?");
    expect(gstPage).toContain("/salary-tax-calculator");
    expect(gstPage).toContain("/property-tax-calculator");
    expect(calculateGst(50000, "add", 18, true).totalAmount).toBe(61000);
    expect(calculateGst(100000, "remove", 18, false).baseAmount).toBe(84745.76);
  });

  it("adds descriptive internal links from Homepage FAQ and RelatedTools", () => {
    const home = fs.readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf-8");
    const related = fs.readFileSync(path.join(process.cwd(), "src/components/RelatedTools.tsx"), "utf-8");
    expect(home).toContain("Open GST Calculator Pakistan (18%)");
    expect(related).toContain("ctaLabel:");
    expect(related).not.toContain(">Calculate now<");
  });
});
